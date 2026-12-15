use std::{fs, path::PathBuf, time::Duration};
use tokio::sync::watch;
use uuid::Uuid;

const ENDPOINT: &str = "https://quotaorb-private-stats.huochao1210.workers.dev/pulse";

pub struct Presence {
    file: PathBuf,
    consent: watch::Sender<Option<Uuid>>,
}

impl Presence {
    fn open(file: PathBuf) -> Self {
        let id = fs::read_to_string(&file)
            .ok()
            .and_then(|s| Uuid::parse_str(&s).ok())
            .filter(|id| id.get_version_num() == 4);
        Self {
            file,
            consent: watch::channel(id).0,
        }
    }

    fn set(&self, enabled: bool) -> Result<(), String> {
        let mut result = Ok(());
        self.consent.send_if_modified(|id| {
            if enabled == id.is_some() {
                return false;
            }
            let next = enabled.then(Uuid::new_v4);
            let saved = if let Some(value) = next {
                fs::create_dir_all(self.file.parent().unwrap())
                    .and_then(|_| fs::write(&self.file, value.simple().to_string()))
            } else {
                match fs::remove_file(&self.file) {
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
                    other => other,
                }
            };
            if saved.is_err() {
                result = Err("Presence preference could not be saved".into());
                return false;
            }
            *id = next;
            true
        });
        result
    }

    pub fn start(dir: PathBuf) -> Self {
        let state = Self::open(dir.join("optional-presence-id"));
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
fn presence_requires_consent_and_forgets_id_on_disable() {
    assert!(client().is_ok());
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("id");
    let state = Presence::open(path.clone());
    assert!(state.consent.borrow().is_none());
    state.set(true).unwrap();
    let id = state.consent.borrow().unwrap();
    assert_eq!(Presence::open(path.clone()).consent.borrow().unwrap(), id);
    let data: serde_json::Value = serde_json::from_str(&payload(id)).unwrap();
    assert_eq!(
        data,
        serde_json::json!({"id":id.simple().to_string(),"version":env!("CARGO_PKG_VERSION"),"platform":std::env::consts::OS})
    );
    state.set(false).unwrap();
    assert!(!path.exists());
    state.set(true).unwrap();
    assert_ne!(state.consent.borrow().unwrap(), id);
}
