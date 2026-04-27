import http from "k6/http";
import { check, sleep } from "k6";

export default function () {
  const BASE_URL = "https://app.nexuscode.codes";
  
  // 1. LOGIN
  const loginPayload = JSON.stringify({ username: "root", password: "rootroot" });
  let res = http.post(`${BASE_URL}/api/login`, loginPayload, { headers: { "Content-Type": "application/json" } });
  
  // 2. SUBMIT PERFECT PALINDROME SOLUTION
  const subPayload = JSON.stringify({
    problem_id: "441",
    language: "C++",
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
bool isPalindrome(string s) {
    string rev = s;
    reverse(rev.begin(), rev.end());
    return s == rev;
}
int main() {
    string s;
    if(cin >> s) {
        if(isPalindrome(s)) cout << "Yes";
        else cout << "No";
    }
    return 0;
}`
  });

  res = http.post(`${BASE_URL}/api/submission`, subPayload, { headers: { "Content-Type": "application/json" } });
  let body = res.json();

  if (body.error) {
    console.log("REJECTED: " + body.error);
  } else {
    console.log("SUBMITTED! ID: " + body.data.submission_id);
  }
}
