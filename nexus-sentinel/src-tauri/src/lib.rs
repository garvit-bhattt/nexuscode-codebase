mod reaper;

use std::sync::{Arc, Mutex};
use tauri::State;
use crate::reaper::Reaper;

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
) -> Result<(), String> {
    // Start Reaper Monitor (Pulse/Heartbeat removed at user request)
    Reaper::start_monitor(state.reaper.clone());
    Ok(())
}

#[tauri::command]
async fn start_waiting_period(
    state: State<'_, AppState>,
) -> Result<(), String> {
    let mut r = state.reaper.lock().unwrap();
    r.is_strict_lockdown = false;
    println!("SENTINEL: Strict lockdown mode DEACTIVATED.");
    Ok(())
}

#[tauri::command]
async fn stop_strict_mode(
    state: State<'_, AppState>,
) -> Result<(), String> {
    let mut r = state.reaper.lock().unwrap();
    r.is_strict_lockdown = false;
    println!("SENTINEL: Strict lockdown mode DEACTIVATED.");
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let reaper = Arc::new(Mutex::new(Reaper::new()));
    let state = AppState { reaper: reaper.clone() };

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .manage(state)
        .setup(move |app| {
            #[cfg(desktop)]
            {
                use tauri_plugin_deep_link::DeepLinkExt;
                let handle = app.handle().clone();
                let reaper_clone = reaper.clone();
                
                app.deep_link().on_open_url(move |event| {
                    for url_str in event.urls() {
                        if let Ok(url) = url::Url::parse(&url_str) {
                            // Catch both nexus-sentinel://attempt and nexus-sentinel:///attempt
                            let is_protocol_match = url.scheme() == "nexus-sentinel" && 
                                (url.host_str() == Some("attempt") || url.path() == "/attempt" || url.path() == "attempt");
                            
                            if is_protocol_match {
                                // Extract params: nexus-sentinel://attempt?token=...&contest_id=...
                                let token = url.query_pairs().find(|(k, _)| k == "token").map(|(_, v)| v.to_string());
                                let contest_id = url.query_pairs().find(|(k, _)| k == "contest_id").map(|(_, v)| v.to_string());
                                
                                if let (Some(t), Some(c)) = (token, contest_id) {
                                    println!("SENTINEL: Protocol match! Token: {}, Contest: {}", t, c);
                                    
                                    // Trigger Strict Mode immediately
                                    {
                                        let mut r = reaper_clone.lock().unwrap();
                                        r.is_strict_lockdown = true;
                                    }
                                    
                                    // Emit event to frontend to show the 30s UI
                                    let _ = tauri::Emitter::emit(&handle, "on-protocol-start", serde_json::json!({
                                        "token": t,
                                        "contest_id": c
                                    }));
                                }
                            }
                        }
                    }
                });
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_fingerprint,
            is_vm_detected,
            start_lockdown,
            start_waiting_period,
            stop_strict_mode
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
