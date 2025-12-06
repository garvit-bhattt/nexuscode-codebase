import requests
import json
import time

BASE_URL = "http://localhost:8000/api"
SESSION = requests.Session()

def login():
    # Login as root
    url = f"{BASE_URL}/login"
    data = {"username": "root", "password": "rootroot"}
    
    # Get CSRF token from profile endpoint which ensures cookie
    SESSION.get(f"{BASE_URL}/profile")
    print(f"Cookies received: {SESSION.cookies.get_dict()}")
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": f"{BASE_URL}/login"
    }
    
    
    res = SESSION.post(url, json=data, headers=headers)
    print(f"Status Code: {res.status_code}")
    try:
        if res.json().get("error"):
            print(f"❌ Login Failed: {res.text}")
            return False
    except ValueError:
        print(f"❌ Failed to parse JSON. Response text:\n{res.text[:500]}")
        return False
    print("✅ Login Successful")
    return True

def test_code_run():
    url = f"{BASE_URL}/code_run"
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": f"{BASE_URL}/code_run"
    }
    
    # Python code that sums two numbers from input
    code = """
import sys
for line in sys.stdin:
    a, b = map(int, line.split())
    print(a + b)
"""
    
    payload = {
        "problem_id": 1, # Using problem 1 (Hello Codebase) just for limits
        "language": "Python3",
        "code": code,
        "input": "10 20"
    }
    
    print("⏳ Sending Code Run Request...")
    try:
        res = SESSION.post(url, json=payload, headers=headers)
        data = res.json()
        
        if data.get("error"):
            print(f"❌ API Error: {data['data']}")
            return
            
        result = data.get("data", {})
        print(f"✅ Result Received: result_code={result.get('result')}")
        print(f"   Output: {repr(result.get('output'))}")
        
        # Check actual output content
        output_content = result.get('output')
        if output_content and output_content.strip() == "30":
            print("🚀 TEST PASSED: Output matches expected '30'")
        else:
             print(f"⚠️ TEST FAILED: Expected '30', got {repr(output_content)}")

    except Exception as e:
        print(f"❌ Request Exception: {e}")

if __name__ == "__main__":
    if login():
        test_code_run()
