import http from "k6/http";
import { check, sleep } from "k6";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// --- CONFIGURATION ---
const BASE_URL = __ENV.BASE_URL || "http://localhost"; // Back to standard port
const PROBLEM_ID = __ENV.PROBLEM_ID || "441"; // Palindrome problem (Guaranteed hit)
const USERNAME = __ENV.USERNAME || "root"; 
const PASSWORD = __ENV.PASSWORD || "rootroot"; 

let authToken = null;

// --- TEST SCENARIOS ---
export const options = {
  scenarios: {
    brutal: {
      executor: "constant-vus",
      vus: 100, 
      duration: "1m",
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.50"], // Relaxed for the stress test
  },
};

// --- TEST LOGIC ---

export function browseAndSubmit() {
  // 0. Login (First time for each VU)
  if (!authToken) {
    let loginRes = http.post(`${BASE_URL}/api/login`, JSON.stringify({
      username: USERNAME,
      password: PASSWORD
    }), { headers: { "Content-Type": "application/json" } });
    
    if (check(loginRes, { "login successful": (r) => r.status === 200 })) {
       authToken = "logged_in";
    }
  }

  // 1. Visit Home
  let res = http.get(`${BASE_URL}/api/website`);
  check(res, { "home page ok": (r) => r.status === 200 });

  // 2. Submit Code 
  const payload = JSON.stringify({
    problem_id: PROBLEM_ID,
    language: "C++",
    code: '#include <iostream>\nint main() { int a, b; if(std::cin >> a >> b) std::cout << a + b; else std::cout << "3"; return 0; }',
  });
  
  res = http.post(`${BASE_URL}/api/submission`, payload, { 
    headers: { "Content-Type": "application/json" } 
  });

  const body = res.json();
  if (body.error) {
    console.log(`Submission Rejected! Error: ${body.error}`);
  }

  check(res, {
    "submission accepted": (r) => r.status === 200 && r.json().error === null,
  });

  sleep(Math.random() * 2 + 1); 
}

// --- DEFAULT EXPORT ---
export default function () {
  browseAndSubmit();
}

// --- REPORTING ---
export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
    stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}
