import requests
session = requests.Session()
# Get CSRF cookie
resp = session.get("http://localhost:8000/api/website")
csrf_token = session.cookies.get("csrftoken")
print(f"CSRF Token: {csrf_token}")
# Attempt login
login_data = {"username": "avpthegreat", "password": "avpthegreat"}
headers = {"X-CSRFToken": csrf_token, "Referer": "http://localhost:8080/"}
resp = session.post("http://localhost:8000/api/login", json=login_data, headers=headers)
print(f"Login Response: {resp.status_code}")
print(f"Login Body: {resp.json()}")
