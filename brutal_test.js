import http from "k6/http";
import { check, sleep } from "k6";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// --- CONFIGURATION ---
const BASE_URL = "https://app.nexuscode.codes";
const PROBLEM_ID = "441";
const USERNAME = "root"; 
const PASSWORD = "rootroot"; 

export const options = {
  scenarios: {
    final_boss: {
      executor: "constant-vus",
      vus: 500, // THE BIG ONE
      duration: "1m",
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<3000"], // Allow up to 3s under massive load
    http_req_failed: ["rate<0.10"], // Allow up to 10% failure at 500 VUs
  },
};

export default function () {
  // 1. LOGIN (Per VU)
  const loginPayload = JSON.stringify({
    username: USERNAME,
    password: PASSWORD
  });

  let res = http.post(`${BASE_URL}/api/login`, loginPayload, { 
    headers: { "Content-Type": "application/json" } 
  });
  
  check(res, { "login ok": (r) => r.status === 200 && !r.json().error });

  // 2. BROWSE
  res = http.get(`${BASE_URL}/api/website`);
  check(res, { "website ok": (r) => r.status === 200 });

  // 3. SUBMIT (The real stress)
  const subPayload = JSON.stringify({
    problem_id: PROBLEM_ID,
    language: "C++",
    code: "#include <iostream>\nint main() { int a, b; if(std::cin >> a >> b) std::cout << a+b; return 0; }"
  });

  res = http.post(`${BASE_URL}/api/submission`, subPayload, { 
    headers: { "Content-Type": "application/json" } 
  });
  
  check(res, { "submission ok": (r) => r.status === 200 && !r.json().error });

  sleep(Math.random() * 2 + 1); 
}

export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
    stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}
