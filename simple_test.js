import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const BASE_URL = "https://app.nexuscode.codes";
  
  // 1. LOGIN
  console.log("Attempting Login...");
  const loginPayload = JSON.stringify({
    username: "root",
    password: "rootroot"
  });

  let res = http.post(`${BASE_URL}/api/login`, loginPayload, { 
    headers: { "Content-Type": "application/json" } 
  });
  
  let body = res.json();
  if (body.error) {
    console.log("LOGIN FAILED: " + JSON.stringify(body));
    return;
  }
  
  // Extract session ID from cookies
  const jar = http.cookieJar();
  const cookies = jar.cookiesForURL(BASE_URL);
  console.log("LOGIN SUCCESSFUL. Cookies received: " + JSON.stringify(cookies));

  // 2. SUBMIT
  console.log("Attempting Submission...");
  const subPayload = JSON.stringify({
    problem_id: "441",
    language: "C++",
    code: "#include <iostream>\nint main() { return 0; }"
  });

  // Forcefully include the cookies in the submission
  res = http.post(`${BASE_URL}/api/submission`, subPayload, { 
    headers: { "Content-Type": "application/json" } 
  });
  
  body = res.json();

  if (body.error) {
    console.log("SUBMISSION REJECTED: " + JSON.stringify(body));
  } else {
    console.log("SUBMISSION ACCEPTED! ID: " + body.data.submission_id);
  }
}
