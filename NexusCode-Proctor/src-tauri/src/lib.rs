// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use serde::Serialize;
use tauri::Emitter;
use tauri::menu::{Menu, Submenu, PredefinedMenuItem};
use sysinfo::{System, Disks};

#[derive(Serialize)]
struct HardwareAudit {
    uuid: String,
    cpu_cores: usize,
    memory_total: u64,
    os_name: String,
    is_vm: bool,
    vm_indicators: Vec<String>,
}

#[tauri::command]
fn get_hardware_audit() -> HardwareAudit {
    let mut s = System::new_all();
    s.refresh_all();
    
    let mut vm_indicators = Vec::new();
    let cpu_brand = s.cpus().get(0).map(|c| c.brand()).unwrap_or("").to_lowercase();
    
    // Heuristic VM Checks
    if cpu_brand.contains("virtual") || cpu_brand.contains("qemu") || cpu_brand.contains("kvm") {
        vm_indicators.push(format!("CPU Brand: {}", cpu_brand));
    }
    
    // Check Disks (often contains VM names)
    let disks = Disks::new_with_refreshed_list();
    for disk in &disks {
        let name = format!("{:?}", disk.name()).to_lowercase();
        if name.contains("vbox") || name.contains("vmware") || name.contains("virtio") {
            vm_indicators.push(format!("Disk Name: {}", name));
        }
    }

    let uuid = machine_uid::get().unwrap_or_else(|_| "HW-UNDETECTABLE".to_string());

    HardwareAudit {
        uuid,
        cpu_cores: s.cpus().len(),
        memory_total: s.total_memory(),
        os_name: System::name().unwrap_or_else(|| "Unknown".into()),
        is_vm: !vm_indicators.is_empty(),
        vm_indicators,
    }
}

#[derive(Serialize)]
struct ProcessAudit {
    flagged: Vec<String>,
    total_count: usize,
    is_vm: bool,
    vm_indicators: Vec<String>,
}

#[tauri::command]
fn get_process_audit() -> ProcessAudit {
    let mut s = System::new_all();
    s.refresh_all();
    
    // Heuristic VM Checks (Integrated from hardware audit)
    let mut vm_indicators = Vec::new();
    let cpu_brand = s.cpus().get(0).map(|c| c.brand()).unwrap_or("").to_lowercase();
    if cpu_brand.contains("virtual") || cpu_brand.contains("qemu") || cpu_brand.contains("kvm") {
        vm_indicators.push(format!("CPU Brand: {}", cpu_brand));
    }
    
    let disks = Disks::new_with_refreshed_list();
    for disk in &disks {
        let name = format!("{:?}", disk.name()).to_lowercase();
        if name.contains("vbox") || name.contains("vmware") || name.contains("virtio") {
            vm_indicators.push(format!("Disk Name: {}", name));
        }
    }

    let blacklist = vec![
        "discord", "obs", "anydesk", "teamviewer", "zoom", "skype", 
        "slack", "telegram", "whatsapp", "wireshark", "fiddler",
        "snippingtool", "screencapture", "record",
        "chatgpt", "spotlight", "alfred", "raycast",
        "vnc", "rustdesk", "parsec", "chrome remote",
        "copilot", "cursor",
        "clipy", "paste", "maccy"
    ];
    
    let mut flagged = Vec::new();
    for process in s.processes().values() {
        let name = process.name().to_str().unwrap_or("").to_lowercase();
        for &forbidden in &blacklist {
            if name.contains(forbidden) {
                flagged.push(name.clone());
                break;
            }
        }
    }
    
    ProcessAudit {
        flagged,
        total_count: s.processes().len(),
        is_vm: !vm_indicators.is_empty(),
        vm_indicators,
    }
}

#[tauri::command]
fn force_exit() {
    std::process::exit(0);
}

// ... existing command handlers ...

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_http::init())
        .setup(|app| {
            // macOS Lockdown: Create a custom menu WITHOUT the Quit item.
            let pkg_info = app.package_info();
            let app_name = &pkg_info.name;
            
            // App Menu (The one with the app name)
            let app_menu = Submenu::with_id(app, "app", app_name, true)?;
            
            app_menu.append(&PredefinedMenuItem::about(app, None, None)?)?;
            app_menu.append(&PredefinedMenuItem::separator(app)?)?;
            app_menu.append(&PredefinedMenuItem::hide(app, None)?)?;
            app_menu.append(&PredefinedMenuItem::hide_others(app, None)?)?;
            app_menu.append(&PredefinedMenuItem::show_all(app, None)?)?;
            // NOTICE: No "Quit" item here!

            let menu = Menu::with_items(app, &[&app_menu])?;
            app.set_menu(menu)?;
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_hardware_audit, get_process_audit, force_exit])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                // Prevent window close directly, notify frontend.
                api.prevent_close();
                let _ = window.emit("app-exit-attempted", ());
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|_app_handle, event| {
        if let tauri::RunEvent::ExitRequested { api, .. } = event {
            // This catches macOS Menubar "Quit" and Cmd+Q if not caught by window.
            // We prevent the exit here as well to force the submission flow.
            api.prevent_exit();
        }
    });
}
