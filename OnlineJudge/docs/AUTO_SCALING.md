# Judge0 Worker Auto-Scaling

## Overview

Automatically scale Judge0 workers based on submission queue depth.

## Quick Start

### Manual Scaling

```bash
# View current workers
./scripts/scale-workers.sh

# Scale to 3 workers
./scripts/scale-workers.sh 3
```

### Auto-Scaling (Recommended for Production)

```bash
# Install dependency
pip install redis

# Run auto-scaler (monitors queue, scales automatically)
python scripts/autoscaler.py

# Dry run (test mode)
python scripts/autoscaler.py --dry-run
```

## Configuration

Edit `autoscaler.config.json`:

```json
{
  "min_workers": 1, // Minimum workers (always keep at least 1)
  "max_workers": 5, // Maximum workers (based on VPS CPU cores)
  "scale_up_threshold": 10, // Scale up when queue exceeds this
  "scale_down_cooldown_seconds": 120 // Wait before scaling down
}
```

## Scaling Logic

| Queue Depth   | Action           |
| ------------- | ---------------- |
| 0 (idle 2min) | Scale to 1       |
| 1-10          | Maintain current |
| 11-20         | Add 1 worker     |
| 21-50         | Add 2 workers    |
| 50+           | Scale to max     |

## Production Setup (VPS)

Run auto-scaler as a systemd service:

```bash
# Create service file
sudo nano /etc/systemd/system/nexuscode-autoscaler.service
```

```ini
[Unit]
Description=NexusCode Judge0 Auto-Scaler
After=docker.service

[Service]
Type=simple
WorkingDirectory=/path/to/nexuscode
ExecStart=/usr/bin/python3 scripts/autoscaler.py
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable nexuscode-autoscaler
sudo systemctl start nexuscode-autoscaler
```
