import requests
import sys
import time
import json

BASE_URL = "http://localhost:8000" # Change this if your backend is on a different port/IP

def test_sovereign_flow(contest_id, username, password):
    session = requests.Session()
    
    # 1. Login
    print(f"[1] Attempting login for {username}...")
    login_url = f"{BASE_URL}/api/login/"
    resp = session.post(login_url, json={"username": username, "password": password})
    if resp.status_code != 200:
        print(f"FAILED: Login failed with status {resp.status_code}")
        print(resp.text)
        return
    print("SUCCESS: Logined.")

    # Extract CSRF token from cookies
    csrftoken = session.cookies.get("csrftoken")
    if csrftoken:
        session.headers.update({"X-CSRFToken": csrftoken})
        print(f"INFO: CSRF Token identified: {csrftoken[:10]}...")
    else:
        # Fallback: some versions need a GET to trigger cookie
        session.get(BASE_URL)
        csrftoken = session.cookies.get("csrftoken")
        if csrftoken:
            session.headers.update({"X-CSRFToken": csrftoken})
            print(f"INFO: CSRF Token identified (via fallback): {csrftoken[:10]}...")

    # 2. Handshake
    print(f"\n[2] Performing Sovereign Handshake for Contest {contest_id}...")
    handshake_url = f"{BASE_URL}/api/contest/sovereign_handshake/"
    fingerprint = "TEST-FINGERPRINT-12345"
    resp = session.post(handshake_url, json={
        "contest_id": contest_id,
        "fingerprint": fingerprint
    })
    
    if resp.status_code != 200:
        print(f"FAILED: Handshake failed with status {resp.status_code}")
        print(resp.text)
        return
    
    res_json = resp.json()
    data = res_json.get("data")
    
    if not isinstance(data, dict):
        print(f"FAILED: Handshake returned success status but data is not a dict: {data}")
        return

    token = data.get("token")
    if not token:
        print(f"FAILED: Handshake successful but no 'token' found in data: {data}")
        return
    print(f"SUCCESS: Handshake complete. Token: {token[:15]}...")

    # 3. Heartbeat
    print(f"\n[3] Sending Sovereign Heartbeat (Pulse 1)...")
    heartbeat_url = f"{BASE_URL}/api/contest/sovereign_heartbeat/"
    resp = session.post(heartbeat_url, json={
        "contest_id": contest_id,
        "fingerprint": fingerprint
    }, headers={"Authorization": f"Token {token}"})
    
    if resp.status_code != 200:
        print(f"FAILED: Heartbeat failed with status {resp.status_code}")
        print(resp.text)
        return
    print("SUCCESS: Heartbeat Pulse 1 accepted.")

    # 4. Violation Simulation
    print(f"\n[4] Simulating Violation Heartbeat...")
    resp = session.post(heartbeat_url, json={
        "contest_id": contest_id,
        "fingerprint": fingerprint,
        "violation_details": "Unauthorized Process: Slack.exe detected."
    }, headers={"Authorization": f"Token {token}"})
    
    if resp.status_code != 200:
        print(f"FAILED: Violation reporting failed.")
        return
    print("SUCCESS: Violation reported and logged.")

    print("\n[VERIFICATION COMPLETE] All Sovereign API endpoints are functional.")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python3 verify_api.py <contest_id> <username> <password>")
        sys.exit(1)
    
    c_id = int(sys.argv[1])
    user = sys.argv[2]
    pwd = sys.argv[3]
    test_sovereign_flow(c_id, user, pwd)
