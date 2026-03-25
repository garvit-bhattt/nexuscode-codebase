mod reaper;
mod pulse;

use std::sync::{Arc, Mutex};
use tauri::State;
use crate::reaper::Reaper;
use crate::pulse::{PulseConfig, start_heartbeat_loop};

struct AppState {
    reaper: Arc<Mutex<Reaper>>,
}

#[tauri::command]
async fn get_fingerprint() -> Result<String, String> {
    machine_uid::get().map_err(|e| e.to_string())
}

#[tauri::command]
async fn is_vm_detected() -> bool {
    Reaper::detect_vm()
}

#[tauri::command]
async fn start_lockdown(
    state: State<'_, AppState>,
    backend_url: String,
    session_token: String,
    contest_id: i32,
) -> Result<(), String> {
    let fingerprint = machine_uid::get().map_err(|e| e.to_string())?;
    
    // Start Reaper Monitor
    Reaper::start_monitor(state.reaper.clone());
    
    // Start Pulse Heartbeat
    let config = PulseConfig {
        backend_url,
        session_token,
        fingerprint,
        contest_id,
    };
    
    tokio::spawn(async move {
        start_heartbeat_loop(config).await;
    });

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let reaper = Arc::new(Mutex::new(Reaper::new()));
    let state = AppState { reaper };

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(state)
        .invoke_handler(tauri::generate_handler![
            get_fingerprint,
            is_vm_detected,
            start_lockdown
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
