import requests
import sys

BASE_URL = "http://localhost:8000"

def test_enforcement(contest_id, username, password):
    session = requests.Session()
    
    # 1. Login
    print(f"[STEP 1] Logging in as {username}...")
    session.post(f"{BASE_URL}/api/login/", json={"username": username, "password": password})
    csrftoken = session.cookies.get("csrftoken")
    session.headers.update({"X-CSRFToken": csrftoken})

    # 2. Try to START contest without handshake
    print(f"\n[TEST 1] START Contest {contest_id} WITHOUT Sovereign Handshake...")
    resp = session.post(f"{BASE_URL}/api/contest/start/", json={"contest_id": contest_id})
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.text}")
    
    if resp.status_code == 400 and "High-Security environment not initialized" in resp.text:
        print("SUCCESS: Entry BLOCKED as expected.")
    else:
        print("FAILED: Global enforcement did not block entry!")
        # return

    # 3. Perform Handshake (Sovereign Verified = True)
    print(f"\n[TEST 2] Performing Handshake...")
    handshake_resp = session.post(f"{BASE_URL}/api/contest/sovereign_handshake/", json={
        "contest_id": contest_id,
        "fingerprint": "VERIFY-ENFORCE-FP"
    })
    try:
        token = handshake_resp.json()["data"]["token"]
        print("Handshake OK.")
    except:
        print("FAILED: Handshake failed.")
        return

    # 4. Try to START contest WITHOUT Heartbeat Pulse (Last Heartbeat is None)
    print(f"\n[TEST 3] START Contest {contest_id} WITH Handshake but NO Heartbeat Pulse...")
    resp = session.post(f"{BASE_URL}/api/contest/start/", json={"contest_id": contest_id})
    print(f"Status: {resp.status_code}")
    print(f"Response: {resp.text}")
    if "Initial pulse not detected" in resp.text:
        print("SUCCESS: Entry BLOCKED without initial pulse.")
    else:
        print("FAILED: Entry allowed without pulse!")

    # 5. Send Heartbeat Pulse
    print(f"\n[STEP 2] Sending Heartbeat Pulse...")
    session.post(f"{BASE_URL}/api/contest/sovereign_heartbeat/", json={
        "contest_id": contest_id,
        "fingerprint": "VERIFY-ENFORCE-FP"
    }, headers={"Authorization": f"Token {token}"})
    print("Pulse OK.")

    # 6. Try to START contest (Should work now)
    print(f"\n[TEST 4] START Contest {contest_id} WITH Heartbeat...")
    resp = session.post(f"{BASE_URL}/api/contest/start/", json={"contest_id": contest_id})
    print(f"Status: {resp.status_code}")
    if resp.status_code == 200:
        print("SUCCESS: Entry ALLOWED after pulse.")
    else:
        print(f"FAILED: Entry blocked despite pulse: {resp.text}")
        return

    # 7. Try to SUBMIT (Should work)
    print(f"\n[TEST 5] SUBMIT Code WITH Active Pulse...")
    resp = session.post(f"{BASE_URL}/api/submission/", json={
        "contest_id": contest_id,
        "problem_id": 60, # Confirmed valid for Contest 13
        "language": "Python3",
        "code": "print(1)"
    })
    print(f"Status: {resp.status_code}")
    if resp.status_code == 200:
        print("SUCCESS: Submission ALLOWED.")
    else:
        print(f"FAILED: Submission blocked despite pulse: {resp.text}")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python3 verify_enforcement.py <contest_id> <username> <password>")
        sys.exit(1)
    test_enforcement(int(sys.argv[1]), sys.argv[2], sys.argv[3])
