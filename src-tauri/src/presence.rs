use std::{fs, path::PathBuf, time::Duration};
use tokio::sync::watch;
use uuid::Uuid;

const ENDPOINT: &str = "https://quotaorb-private-stats.huochao1210.workers.dev/pulse";

pub struct Presence {
    file: PathBuf,
    consent: watch::Sender<Option<Uuid>>,
}

// Older builds always created the config directory, even with reporting off.
// An existing profile or an inconclusive check must never opt an upgrade in.
pub fn is_new_profile(dir: &std::path::Path) -> bool {
    dir.is_absolute() && matches!(dir.try_exists(), Ok(false))
}

impl Presence {
    fn open(file: PathBuf, new_profile: bool) -> Self {
        let saved = fs::read_to_string(&file);
        let initialize =
            new_profile && matches!(&saved, Err(e) if e.kind() == std::io::ErrorKind::NotFound);
        let id = saved
            .ok()
            .and_then(|s| Uuid::parse_str(&s).ok())
            .filter(|id| id.get_version_num() == 4);
        let state = Self {
            file,
            consent: watch::channel(id).0,
        };
        if initialize && state.set(true).is_err() {
            log::warn!("Could not save device statistics preference; reporting remains off");
        }
        state
    }

    fn set(&self, enabled: bool) -> Result<(), String> {
        let mut result = Ok(());
        self.consent.send_if_modified(|id| {
            if enabled == id.is_some() {
                return false;
            }
            let next = enabled.then(Uuid::new_v4);
            // Keep an explicit off marker without retaining the installation ID.
            let value = next
                .map(|id| id.simple().to_string())
                .unwrap_or_else(|| "disabled".into());
            let saved = fs::create_dir_all(self.file.parent().unwrap())
                .and_then(|_| fs::write(&self.file, value));
            if saved.is_err() {
                result = Err("Presence preference could not be saved".into());
                return false;
            }
            *id = next;
            true
        });
        result
    }

    pub fn start(dir: PathBuf, new_profile: bool) -> Self {
        let state = Self::open(dir.join("optional-presence-id"), new_profile);
        let mut rx = state.consent.subscribe();
        if matches!(std::env::consts::OS, "windows" | "macos") {
            tauri::async_runtime::spawn(async move {
                loop {
                    let current = *rx.borrow_and_update();
                    if let Some(id) = current {
                        tokio::select! {
                            changed = rx.changed() => if changed.is_err() {break},
                            _ = async {
                                let delay = if pulse(id).await {300} else {1800};
                                tokio::time::sleep(Duration::from_secs(delay)).await;
                            } => {}
                        }
                    } else if rx.changed().await.is_err() {
                        break;
                    }
                }
            });
        }
        state
    }
}

fn payload(id: Uuid) -> String {
    serde_json::json!({"id":id.simple().to_string(),"version":env!("CARGO_PKG_VERSION"),"platform":std::env::consts::OS}).to_string()
}

fn client() -> Result<reqwest::Client, reqwest::Error> {
    let _ = rustls::crypto::ring::default_provider().install_default();
    reqwest::Client::builder()
        .timeout(Duration::from_secs(6))
        .redirect(reqwest::redirect::Policy::none())
        .build()
}

async fn pulse(id: Uuid) -> bool {
    let Ok(client) = client() else {
        return false;
    };
    client
        .post(ENDPOINT)
        .header("Content-Type", "application/json")
        .body(payload(id))
        .send()
        .await
        .is_ok_and(|r| r.status().is_success())
}

#[tauri::command]
pub fn get_presence(state: tauri::State<'_, Presence>) -> bool {
    state.consent.borrow().is_some()
}

#[tauri::command]
pub fn set_presence(state: tauri::State<'_, Presence>, enabled: bool) -> Result<(), String> {
    state.set(enabled)
}

#[test]
fn upgrade_preserves_preferences_and_disabling_forgets_id() {
    assert!(client().is_ok());
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("id");
    let state = Presence::open(path.clone(), false);
    assert!(state.consent.borrow().is_none());
    state.set(true).unwrap();
    let id = state.consent.borrow().unwrap();
    assert_eq!(
        Presence::open(path.clone(), false)
            .consent
            .borrow()
            .unwrap(),
        id
    );
    let data: serde_json::Value = serde_json::from_str(&payload(id)).unwrap();
    assert_eq!(
        data,
        serde_json::json!({"id":id.simple().to_string(),"version":env!("CARGO_PKG_VERSION"),"platform":std::env::consts::OS})
    );
    state.set(false).unwrap();
    assert_eq!(fs::read_to_string(&path).unwrap(), "disabled");
    assert!(Presence::open(path.clone(), true)
        .consent
        .borrow()
        .is_none());
    state.set(true).unwrap();
    assert_ne!(state.consent.borrow().unwrap(), id);
}

#[test]
fn only_a_clean_first_run_defaults_on() {
    let dir = tempfile::tempdir().unwrap();
    let config = dir.path().join("config");
    let file = dir.path().join("local/optional-presence-id");
    let first = is_new_profile(&config);
    assert!(first);
    // The normal startup creates pairing data before starting Presence.
    fs::create_dir_all(&config).unwrap();
    assert!(!is_new_profile(&config));
    let state = Presence::open(file.clone(), first);
    let id = state.consent.borrow().unwrap();
    assert_eq!(
        *Presence::open(file.clone(), false).consent.borrow(),
        Some(id)
    );
    state.set(false).unwrap();
    assert!(Presence::open(file.clone(), false)
        .consent
        .borrow()
        .is_none());
    fs::write(&file, "invalid").unwrap();
    assert!(Presence::open(file.clone(), true)
        .consent
        .borrow()
        .is_none());
    assert_eq!(fs::read_to_string(file).unwrap(), "invalid");
    assert!(Presence::open(config, true).consent.borrow().is_none());
}
