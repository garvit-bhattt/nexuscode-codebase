# 🚀 NexusCode: Fresh Install & Recovery Guide

Follow these steps **after** your VPS OS is re-installed and you have a clean terminal.

## 1. Environment Setup

Install Docker and Git if not already present.

```bash
# Update OS
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install docker.io docker-compose -y
sudo systemctl start docker
sudo systemctl enable docker
```

## 2. Clone the Repository

Clone the codebase. It now includes the **Deadlock Fix** and **Safe-Start (No-SSL) config** by default.

```bash
git clone https://github.com/AVPthegreat/nexuscode-codebase.git
cd nexuscode-codebase
```

## 3. Launch the System

Start all containers. Because the default configuration is now HTTP-only, it will work immediately without certificates.

```bash
docker compose up -d
```

## 4. Final Verification (Heart of the Fix)

1.  **Create Admin**:
    ```bash
    docker exec -it nexus_v2-oj-backend-1 python3 manage.py createsuperuser
    ```
2.  **Access Web UI**:
    Go to `http://app.nexuscode.codes` (**Use HTTP**, not HTTPS).
3.  **Test Judging**:
    - Import a problem.
    - Submit a manual solution.
    - **It should be Accepted in <3 seconds.**

## 5. (Optional) Re-enable SSL/HTTPS

Once you confirm the judging is fixed and stable, you can restore SSL:

1.  **Rename Config**:
    ```bash
    cp OnlineJudge/deploy/nginx/nginx.conf.ssl OnlineJudge/deploy/nginx/nginx.conf
    ```
2.  **Start Certbot**:
    Follow your usual Certbot command to generate certificates into `OnlineJudge/data/certbot`.
3.  **Restart Nginx**:
    ```bash
    docker compose restart oj-nginx
    ```

---

> [!IMPORTANT]
> Do NOT turn on the **Noids** until you have successfully AC'd a manual submission. When you do, keep the rate below **20/hour** to ensure continuous stability.
