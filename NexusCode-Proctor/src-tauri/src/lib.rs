// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use serde::Serialize;
use tauri::{Emitter, Manager, Runtime};
use tauri::menu::{Menu, Submenu, PredefinedMenuItem};
use sysinfo::{System, Disks};
use std::sync::{Arc, Mutex};
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;
use rdev::{grab, Event, EventType, Key};

#[derive(Serialize, Clone)]
struct HardwareAudit {
    uuid: String,
    cpu_cores: usize,
    memory_total: u64,
    os_name: String,
    is_vm: bool,
    vm_indicators: Vec<String>,
}

#[derive(Serialize, Clone)]
struct ProcessAudit {
    flagged: Vec<String>,
    total_count: usize,
    is_vm: bool,
    vm_indicators: Vec<String>,
}

lazy_static::lazy_static! {
    static ref BLACKLIST: Vec<&'static str> = vec![
        "discord", "obs", "anydesk", "teamviewer", "zoom", "skype", 
        "slack", "telegram", "whatsapp", "wireshark", "fiddler",
        "snippingtool", "screencapture", "record",
        "chatgpt", "spotlight", "alfred", "raycast",
        "vnc", "rustdesk", "parsec", "chrome remote",
        "copilot", "cursor",
        "clipy", "paste", "maccy", "activity monitor",
        "browser", "chrome", "firefox", "safari", "edge"
    ];

    static ref CMD_PRESSED: AtomicBool = AtomicBool::new(false);
}

fn input_callback(event: Event) -> Option<Event> {
    match event.event_type {
        EventType::KeyPress(Key::MetaLeft) | EventType::KeyPress(Key::MetaRight) => {
            CMD_PRESSED.store(true, Ordering::SeqCst);
            Some(event)
        }
        EventType::KeyRelease(Key::MetaLeft) | EventType::KeyRelease(Key::MetaRight) => {
            CMD_PRESSED.store(false, Ordering::SeqCst);
            Some(event)
        }
        EventType::KeyPress(k) => {
            let is_cmd = CMD_PRESSED.load(Ordering::SeqCst);
            match k {
                Key::Tab if is_cmd => None,   // Block Cmd+Tab
                Key::Space if is_cmd => None, // Block Cmd+Space
                Key::KeyQ if is_cmd => None,   // Block Cmd+Q
                Key::KeyH if is_cmd => None,   // Block Cmd+H
                Key::KeyM if is_cmd => None,   // Block Cmd+M
                Key::F11 => None,             // Block Show Desktop
                Key::F12 => None,             // Block Dashboard
                _ => Some(event),
            }
        }
        _ => Some(event),
    }
}

fn perform_audit(sys: &mut System) -> ProcessAudit {
    sys.refresh_all();
    
    let mut vm_indicators = Vec::new();
    let cpu_brand = sys.cpus().get(0).map(|c| c.brand()).unwrap_or("").to_lowercase();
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

    let mut flagged = Vec::new();
    for process in sys.processes().values() {
        let name = process.name().to_str().unwrap_or("").to_lowercase();
        for &forbidden in BLACKLIST.iter() {
            if name.contains(forbidden) {
                flagged.push(name.clone());
                break;
            }
        }
    }
    
    ProcessAudit {
        flagged,
        total_count: sys.processes().len(),
        is_vm: !vm_indicators.is_empty(),
        vm_indicators,
    }
}

#[tauri::command]
fn get_hardware_audit() -> HardwareAudit {
    let mut s = System::new_all();
    s.refresh_all();
    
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

#[tauri::command]
fn get_process_audit() -> ProcessAudit {
    let mut s = System::new_all();
    perform_audit(&mut s)
}

#[tauri::command]
fn force_exit() {
    std::process::exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let system = Arc::new(Mutex::new(System::new_all()));
    
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_http::init())
        .setup(move |app| {
            // macOS Lockdown: Create a custom menu WITHOUT the Quit item.
            let pkg_info = app.package_info();
            let app_name = &pkg_info.name;
            
            let app_menu = Submenu::with_id(app, "app", app_name, true)?;
            app_menu.append(&PredefinedMenuItem::about(app, None, None)?)?;
            app_menu.append(&PredefinedMenuItem::separator(app)?)?;
            app_menu.append(&PredefinedMenuItem::hide(app, None)?)?;
            app_menu.append(&PredefinedMenuItem::hide_others(app, None)?)?;
            app_menu.append(&PredefinedMenuItem::show_all(app, None)?)?;

            let menu = Menu::with_items(app, &[&app_menu])?;
            app.set_menu(menu)?;

            // Background Process Monitor
            let app_handle = app.handle().clone();
            let monitor_system = Arc::clone(&system);
            
            thread::spawn(move || {
                loop {
                    thread::sleep(Duration::from_secs(2));
                    let mut sys = monitor_system.lock().unwrap();
                    let audit = perform_audit(&mut sys);
                    
                    if !audit.flagged.is_empty() {
                        let _ = app_handle.emit("proctor-breach", audit);
                    }
                }
            });

            /*
            // Start Input Suppression (macOS Accessibility permissions required)
            thread::spawn(|| {
                if let Err(error) = grab(input_callback) {
                    eprintln!("Input suppression error (likely missing Accessibility permissions): {:?}", error);
                }
            });
            */
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_hardware_audit, get_process_audit, force_exit])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.emit("app-exit-attempted", ());
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|_app_handle, event| {
        if let tauri::RunEvent::ExitRequested { api, .. } = event {
            api.prevent_exit();
        }
    });
}

