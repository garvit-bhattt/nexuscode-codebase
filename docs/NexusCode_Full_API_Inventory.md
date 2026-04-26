# NexusCode Full API Inventory

This document provides a comprehensive list of all backend API endpoints available in the NexusCode platform. It is organized by application and intended for developers and system administrators.

## 1. User Authentication & Profile (`/api/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `login/` | POST | Authenticate user and create session. |
| `login/token/` | POST | Authenticate using a persistent token. |
| `logout/` | POST | Invalidate the current session. |
| `register/` | POST | Register a new user account. |
| `profile/` | GET/POST | Fetch or update user profile details. |
| `profile/fresh_display_id` | GET | Refresh the display ID for problem tracking. |
| `change_password/` | POST | Update user password. |
| `change_email/` | POST | Update user email. |
| `apply_reset_password/` | POST | Request a password reset link. |
| `reset_password/` | POST | Reset password using a valid token. |
| `captcha/` | GET | Generate a captcha for secure operations. |
| `check_username_or_email` | GET | Check if username or email is already taken. |
| `user_rank/` | GET | Fetch the global user ranking. |
| `submission_heatmap/` | GET | Fetch submission activity data for the profile heatmap. |
| `sessions/` | GET/DELETE | Manage active user sessions. |
| `tfa_required/` | GET | Check if Two-Factor Authentication is required. |
| `two_factor_auth/` | POST | Verify 2FA code. |
| `verify_email/` | GET | Verify email address via token. |
| `open_api_appkey/` | GET/POST | Manage API keys for external access. |
| `sso/` | GET | Single Sign-On entry point. |

## 2. Problem Management
### Public (`/api/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `problem/` | GET | Fetch a specific problem (requires query params). |
| `problem/list/` | GET | Fetch a paginated list of public problems. |
| `problem/detail/{id}` | GET | Fetch detailed problem content, constraints, and samples. |
| `problem/tags/` | GET | List available problem tags/categories. |

### Administrative (`/api/admin/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `problem/` | GET/POST/PUT/DELETE | Full CRUD operations for problems. |
| `problem/import/` | POST | Bulk import problems via ZIP/JSON. |
| `problem/export/` | GET | Export problems for backup or migration. |
| `problem/zip/` | POST | Export problems as ZIP format. |

## 3. Contest System
### Public (`/api/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `contest/` | GET | Fetch a specific contest or its status. |
| `contest/list/` | GET | Fetch all active, upcoming, and past contests. |
| `contest/register/` | POST | Register the current user for a contest. |
| `contest/rank/` | GET | Fetch the live scoreboard for a specific contest. |

### Administrative (`/api/admin/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `contest/` | GET/POST/PUT/DELETE | Manage contest schedules and configurations. |
| `contest/announcement/` | GET/POST/PUT/DELETE | Post staff announcements within a contest. |

## 4. Submissions & Execution
### Public (`/api/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `submission/` | POST | Submit code for evaluation. |
| `submission/list/` | GET | Fetch past submissions (can be filtered by user/problem). |
| `submission/status/` | GET | Poll the status of a specific submission. |
| `proctor/heartbeat/` | POST | Tracking heartbeat during proctored exams. |

### Administrative (`/api/admin/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `submission/rejudge/` | POST | Manually trigger a rejudge for specific submissions. |

## 5. System Analytics & Administration (`/api/admin/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `user/` | GET/POST/PUT/DELETE | Full CRUD operations for user management. |
| `generate_user/` | POST | Bulk generate user accounts for contests. |
| `user/mastery_stats/` | GET | Detailed performance breakdown for users. |
| `analytics/class_health/` | GET | View performance metrics for a group of students. |
| `analytics/integrity/` | GET | Access the plagiarism and integrity dashboard. |
| `analytics/check_similarity/` | POST | Run similarity check against submissions. |
| `analytics/contest_stats/` | GET | Statistical analysis of contest outcomes. |
| `analytics/audit_logs/` | GET | View administrative action logs. |
| `report_card/search/` | GET | Search for student records. |
| `report_card/{username}/` | GET | Get individual student report card data. |
| `report_card/{username}/export/` | GET | Export high-quality PDF report card. |
| `noid/config/` | GET/POST | Manage NoID (custom ID) system settings. |

## 6. Community & Utilities (`/api/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `announcement/` | GET | Fetch global system announcements. |
| `notification/list/` | GET | Fetch user-specific notifications. |
| `discussion/posts/` | GET/POST | Manage forum posts and replies. |
| `nexus/projects/` | GET/POST | Manage custom Nexus integration projects. |
| `upload_image/` | POST | Upload images for rich text content. |
| `upload_file/` | POST | Upload general files (e.g., sample datasets). |

---
*Generated by Antigravity on 2026-04-02*
