import http from "k6/http";
import { check, sleep } from "k6";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// --- CONFIGURATION ---
const BASE_URL = __ENV.BASE_URL || "http://localhost";
const PROBLEM_ID = __ENV.PROBLEM_ID || "1";
const USERNAME = __ENV.USERNAME || "root"; // Using root for the stress test
const PASSWORD = __ENV.PASSWORD || "rootroot"; // Default password

let authToken = null;

// --- TEST SCENARIOS ---
export const options = {
  scenarios: {
    brutal: {
      executor: "constant-vus",
      vus: 100, // Starting with 100
      duration: "1m",
    },
  },
    // SCENARIO 2: The Contest Rush (Ramping Load)
    rush: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 100 }, // Ramp to 100 users
        { duration: "1m", target: 500 }, // Ramp to 500 users
        { duration: "30s", target: 0 }, // Cool down
      ],
      exec: "browseAndSubmit",
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<1000"], // 95% of requests must be under 1s
    http_req_failed: ["rate<0.05"], // Error rate must be under 5%
  },
};

// --- TEST LOGIC ---

// Scenario 1 Logic: Just check if the site is up
export function sanityCheck() {
  const res = http.get(`${BASE_URL}/api/website`);
  check(res, {
    "website config loaded": (r) => r.status === 200,
    "has title": (r) => r.json().data.website_name !== undefined,
  });
  sleep(1);
}

// Scenario 2 Logic: Real user journey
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

  // 2. Fetch Problems
  res = http.get(`${BASE_URL}/api/problems?limit=20`);
  check(res, { "problems loaded": (r) => r.status === 200 });

  // 3. View Leaderboard (Heavy Read)
  res = http.get(`${BASE_URL}/api/contest/ranking?limit=50`);
  check(res, { "leaderboard ok": (r) => r.status === 200 });

  // 4. Submit Code (The "Write" Stress)
  const payload = JSON.stringify({
    problem_id: PROBLEM_ID,
    language: "C++",
    code: '#include <iostream>\nint main() { int a, b; if(std::cin >> a >> b) std::cout << a + b; return 0; }',
  });
  
  // Note: Standard OnlineJudge expects 'problem_id' to be the numeric ID from the list
  res = http.post(`${BASE_URL}/api/submission`, payload, { 
    headers: { "Content-Type": "application/json" } 
  });

  check(res, {
    "submission accepted": (r) => r.status === 200,
  });

  sleep(Math.random() * 2 + 1); 
}

// --- DEFAULT EXPORT ---
export default function () {
  browseAndSubmit();
}

// --- REPORTING ---
export function handleSummary(data) {
  console.log("Generating Reports...");
  return {
    "report.html": htmlReport(data),
    stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}
