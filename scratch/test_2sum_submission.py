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
        "problem_id": 314, # 2Sum
        "language": lang,
        "code": code
    }
    
    print(f"\n⏳ Sending 2Sum {lang} Submission Request...")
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
        
        if result not in [6, 7]:
            print(f"🎉 Final Submission Details: {json.dumps(details, indent=2)}")
            if result == 0:
                print(f"🚀 2Sum {lang} SUBMISSION PASSED (Accepted)")
                return True
            else:
                print(f"⚠️ 2Sum {lang} SUBMISSION FAILED (result={result})")
                return False
                
    print("❌ Submission grading timed out.")
    return False

cpp_code = """
#include <unordered_map>
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); ++i) {
            int diff = target - nums[i];
            if (seen.count(diff)) {
                return {seen[diff], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
"""

python_code = """
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, num in enumerate(nums):
            diff = target - num
            if diff in seen:
                return [seen[diff], i]
            seen[num] = i
        return []
"""

if __name__ == "__main__":
    if login():
        cpp_ok = submit("C++", cpp_code)
        py_ok = submit("Python3", python_code)
        if cpp_ok and py_ok:
            print("\n🌟 BOTH 2SUM SUBMISSIONS PASSED SUCCESSFULLY!")
        else:
            print("\n❌ SOME SUBMISSIONS FAILED.")
