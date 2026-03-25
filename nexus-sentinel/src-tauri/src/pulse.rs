use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::time::Duration;
use tokio::time::sleep;

#[derive(Serialize, Deserialize, Clone)]
pub struct PulseConfig {
    pub backend_url: String,
    pub session_token: String,
    pub fingerprint: String,
    pub contest_id: i32,
}

#[derive(Serialize)]
struct HeartbeatRequest {
    pub contest_id: i32,
    pub fingerprint: String,
    pub violation_details: Option<String>,
}

pub async fn start_heartbeat_loop(config: PulseConfig) {
    let client = Client::new();
    let url = format!("{}/api/contest/sovereign_heartbeat/", config.backend_url);

    loop {
        let payload = HeartbeatRequest {
            contest_id: config.contest_id,
            fingerprint: config.fingerprint.clone(),
            violation_details: None, // Can be expanded to report specific reaper events
        };

        match client.post(&url)
            .header("Authorization", format!("Token {}", config.session_token))
            .json(&payload)
            .send()
            .await 
        {
            Ok(resp) => {
                if resp.status().is_success() {
                    println!("SENTINEL: Heartbeat synced successfully.");
                } else {
                    eprintln!("SENTINEL: Heartbeat failed with status: {}", resp.status());
                }
            }
            Err(e) => {
                eprintln!("SENTINEL: Network error during heartbeat: {}", e);
            }
        }

        sleep(Duration::from_secs(30)).await;
    }
}
