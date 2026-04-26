# NexusCode API Endpoints Documentation v1.0

## Base URL
`/api/v1/`

---

## 1. Authentication & Users
| Endpoint | Method | Params | Description |
| :--- | :--- | :--- | :--- |
| `auth/login` | POST | `username`, `password` | User authentication |
| `auth/register` | POST | `username`, `email`, `password` | New account creation |
| `user/profile` | GET | Token | Fetch current user info |
| `user/logout` | POST | Token | Invalidate session |

---

## 2. Problem Management
| Endpoint | Method | Params | Description |
| :--- | :--- | :--- | :--- |
| `problem/list` | GET | `page`, `tag` | Fetch paginated problems |
| `problem/detail/{id}` | GET | `id` | Detailed problem data |
| `problem/submit` | POST | `problem_id`, `code`, `lang` | Create a submission |
| `problem/status` | GET | `submission_id` | Check judging progress |

---

## 3. Contests
| Endpoint | Method | Params | Description |
| :--- | :--- | :--- | :--- |
| `contest/list` | GET | `status` | Active/Past/Future contests |
| `contest/register` | POST | `contest_id` | Join a contest |
| `contest/rank` | GET | `contest_id`, `page` | Real-time scoreboard |

---

## 4. Administrative (Staff only)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `admin/problem/add` | POST | Create new challenge |
| `admin/worker/status` | GET | Monitor judge worker health |
| `admin/stats/load` | GET | Fetch real-time RPS and load |

---

## 5. Security & Rate Limiting
- **Token Type**: Bearer (JWT)
- **Rate Limit**: 100 requests per minute (Standard), 10,000 requests per minute (Contestant)
- **CORS**: Allowed for `*.nexuscode.edu`

---
*Documentation drafted for NexusCode v1 Production Environment.*
