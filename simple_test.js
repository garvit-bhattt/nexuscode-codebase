import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const BASE_URL = "http://localhost";
  const payload = JSON.stringify({
    username: "root",
    password: "rootroot"
  });

  // 1. LOGIN
  console.log("Attempting Login...");
  let res = http.post(`${BASE_URL}/api/login`, payload, { headers: { "Content-Type": "application/json" } });
  let body = res.json();
  
  if (body.error) {
    console.log("LOGIN FAILED: " + body.error);
    return;
  }
  console.log("LOGIN SUCCESSFUL");

  // 2. SUBMIT
  console.log("Attempting Submission...");
  const subPayload = JSON.stringify({
    problem_id: "441",
    language: "C++",
    code: "#include <iostream>\nint main() { return 0; }"
  });

  res = http.post(`${BASE_URL}/api/submission`, subPayload, { headers: { "Content-Type": "application/json" } });
  body = res.json();

  if (body.error) {
    console.log("SUBMISSION REJECTED: " + body.error);
  } else {
    console.log("SUBMISSION ACCEPTED! ID: " + body.data.submission_id);
  }
}
