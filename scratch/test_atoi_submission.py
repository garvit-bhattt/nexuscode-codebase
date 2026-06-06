import requests
import json
import time

BASE_URL = "http://localhost:8000/api"
SESSION = requests.Session()

def login():
    url = f"{BASE_URL}/login"
    data = {"username": "root", "password": "rootroot"}
    
    SESSION.get(f"{BASE_URL}/profile")
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": f"{BASE_URL}/login"
    }
    
    res = SESSION.post(url, json=data, headers=headers)
    if res.status_code != 200 or res.json().get("error"):
        print(f"❌ Login Failed: {res.text}")
        return False
    print("✅ Login Successful")
    return True

def submit(lang, code):
    url = f"{BASE_URL}/submission"
    csrftoken = SESSION.cookies.get('csrftoken')
    headers = {
        "X-CSRFToken": csrftoken,
        "Referer": f"{BASE_URL}/submission"
    }
    
    payload = {
        "problem_id": 321,
        "language": lang,
        "code": code
    }
    
    print(f"\n⏳ Sending {lang} Submission Request...")
    res = SESSION.post(url, json=payload, headers=headers)
    data = res.json()
    
    if data.get("error"):
        print(f"❌ API Error: {data['data']}")
        return False
        
    submission_id = data.get("data", {}).get("submission_id")
    print(f"✅ Submission Created: submission_id={submission_id}")
    
    print("⏳ Polling submission status...")
    for attempt in range(20):
        time.sleep(1)
        poll_res = SESSION.get(f"{url}?id={submission_id}")
        poll_data = poll_res.json()
        
        if poll_data.get("error"):
            print(f"❌ Polling Error: {poll_data['data']}")
            return False
            
        details = poll_data.get("data", {})
        result = details.get("result")
        print(f"   Attempt {attempt+1}: result={result}")
        
        # Result is not Compiling (6) or Judging (7)
        if result not in [6, 7]:
            print(f"🎉 Final Submission Details: {json.dumps(details, indent=2)}")
            if result == 0:
                print(f"🚀 {lang} SUBMISSION PASSED (Accepted)")
                return True
            else:
                print(f"⚠️ {lang} SUBMISSION FAILED (result={result})")
                return False
                
    print("❌ Submission grading timed out.")
    return False

cpp_code = """
class Solution {
public:
    int myAtoi(string s) {
        int i = 0, n = s.size();

        // Skip leading spaces
        while (i < n && s[i] == ' ') {
            i++;
        }

        // Handle sign
        int sign = 1;
        if (i < n && (s[i] == '+' || s[i] == '-')) {
            if (s[i] == '-') {
                sign = -1;
            }
            i++;
        }

        long long result = 0;

        // Read digits
        while (i < n && isdigit(s[i])) {
            result = result * 10 + (s[i] - '0');

            // Handle overflow
            if (sign * result > INT_MAX)
                return INT_MAX;
            if (sign * result < INT_MIN)
                return INT_MIN;

            i++;
        }

        return sign * result;
    }
};
"""

python_code = """
class Solution:
    def myAtoi(self, s: str) -> int:
        s = s.lstrip()
        if not s:
            return 0

        sign = -1 if s[0] == '-' else 1
        if s[0] in '+-':
            s = s[1:]

        num = 0
        for ch in s:
            if not ch.isdigit():
                break
            num = num * 10 + int(ch)

        num *= sign
        return max(-(2**31), min(num, 2**31 - 1))
"""

if __name__ == "__main__":
    if login():
        cpp_ok = submit("C++", cpp_code)
        py_ok = submit("Python3", python_code)
        if cpp_ok and py_ok:
            print("\n🌟 BOTH SUBMISSIONS PASSED SUCCESSFULLY!")
        else:
            print("\n❌ SOME SUBMISSIONS FAILED.")
