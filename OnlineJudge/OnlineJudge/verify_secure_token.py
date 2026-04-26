import requests
import hashlib
import sys

BASE_URL = "http://localhost:8000/api"
SESSION = requests.Session()

def login():
    SESSION.get(f"{BASE_URL}/profile")
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": f"{BASE_URL}/login"
    }
    data = {"username": "root", "password": "rootroot"}
    res = SESSION.post(f"{BASE_URL}/login", json=data, headers=headers)
    if res.json().get("error"):
        print(f"❌ Login Failed: {res.text}")
        return False
    return True

def enable_api():
    # Enable API for user if not enabled, or just proceed to generate key
    # There isn't an explicit enable endpoint, POSTing to open_api_appkey enables it
    pass

def test_secure_token():
    # 1. Generate Key
    url = f"{BASE_URL}/open_api_appkey"
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": url,
        "Content-Type": "application/json"
    }
    
    print("🔄 Generating new API key...")
    res = SESSION.post(url, headers=headers)
    if res.status_code != 200:
        print(f"❌ Failed to generate key: {res.text}")
        return

    data = res.json().get("data", {})
    print(f"DEBUG: Data received type: {type(data)} content: {data}")
    if isinstance(data, str):
         print("❌ API returned string instead of dict. Failed.")
         return

    raw_key = data.get("appkey")
    if not raw_key:
        print("❌ API did not return raw key!")
        return
    print(f"✅ Received Raw Key: {raw_key}")
    
    # 2. Verify Key is masked in GET request
    print("🔄 Checking GET /open_api_appkey...")
    res = SESSION.get(url)
    data = res.json().get("data")
    if data == "******":
        print("✅ Key is correctly masked (******)")
    else:
        print(f"⚠️ Warning: Key not masked? Got: {data}")

    # 3. Use Key for Authentication
    # Try to access a protected endpoint using headers
    print("🔄 Testing Authentication with Raw Key...")
    test_headers = {"appkey": raw_key}
    # UserRank is public, let's use something else or just verify UserProfile
    # APIAuthMiddleware sets request.user based on key.
    
    # We need an endpoint that works with API key. 
    # Let's try /api/profile but without session cookies
    test_session = requests.Session()
    res = test_session.get(f"{BASE_URL}/profile", headers=test_headers)
    
    if res.status_code == 200 and res.json().get("data"):
        print("✅ Authentication Successful (200 OK)")
    else:
        print(f"❌ Authentication Failed: {res.status_code} {res.text}")

if __name__ == "__main__":
    if login():
        test_secure_token()
