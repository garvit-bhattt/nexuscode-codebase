use sysinfo::{ProcessRefreshKind, ProcessesToUpdate, System};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

pub struct Reaper {
    system: System,
    blacklist: Vec<String>,
}

impl Reaper {
    pub fn new() -> Self {
        let blacklist = vec![
            "slack".to_string(),
            "discord".to_string(),
            "teams".to_string(),
            "zoom".to_string(),
            "anydesk".to_string(),
            "teamviewer".to_string(),
            "vmware".to_string(),
            "vbox".to_string(),
            "wireshark".to_string(),
            "obs".to_string(),
        ];
        Self {
            system: System::new_all(),
            blacklist,
        }
    }

    pub fn start_monitor(reaper: Arc<Mutex<Self>>) {
        thread::spawn(move || {
            loop {
                {
                    let mut r = reaper.lock().unwrap();
                    r.system.refresh_processes_specifics(ProcessesToUpdate::All, true, ProcessRefreshKind::everything());
                    
                    for (pid, process) in r.system.processes() {
                        let name = process.name().to_string_lossy().to_lowercase();
                        for forbidden in &r.blacklist {
                            if name.contains(forbidden) {
                                println!("SENTINEL: Terminating unauthorized process: {} (PID: {})", name, pid);
                                process.kill();
                            }
                        }
                    }
                }
                thread::sleep(Duration::from_secs(2));
            }
        });
    }

    pub fn detect_vm() -> bool {
        let s = System::new_all();
        let board_vendor = System::name().unwrap_or_default().to_lowercase();
        let board_name = System::long_os_version().unwrap_or_default().to_lowercase();
        let cpu_brand = s.cpus().first().map(|c| c.brand().to_lowercase()).unwrap_or_default();

        let vm_keywords = vec!["vmware", "virtualbox", "qemu", "hyper-v", "parallels", "xen"];
        
        for kw in vm_keywords {
            if board_vendor.contains(kw) || board_name.contains(kw) || cpu_brand.contains(kw) {
                return true;
            }
        }
        false
    }
}
