# Project Folder Structure & Tech Stack

**NexusCode Online Judge System**  
**Date:** January 11, 2026

---

## 📦 ROOT DIRECTORY STRUCTURE

```
codebase-judge-system-v1/
├── OnlineJudge/                    # Django backend (API server)
├── OnlineJudgeFE/                  # Vue.js frontend (web app)
├── JudgeServer/                    # Flask judge service (code executor)
├── Judger/                         # C sandbox binary (security layer)
├── LandingPage/                    # Static landing page
├── framer/                         # Framer.js design components
├── landing/                        # HTML/CSS landing site
├── docs/                           # Documentation
├── docker-compose.yml              # Production orchestration
├── docker-compose.dev.yml          # Development orchestration
├── startup.sh                      # Production startup script
├── startup-dev.sh                  # Development startup script
├── .env.example                    # Environment template
└── [Various README & Config Files]
```

---

## 🎯 MAIN COMPONENTS

### 1. **OnlineJudge/** (Backend - Django REST API)

**Tech Stack:**
- **Language:** Python 3.12
- **Framework:** Django 5.1.3 + Django REST Framework
- **Server:** Daphne (ASGI for WebSocket support)
- **Database:** PostgreSQL 16
- **Cache & Queue:** Redis 6 + Dramatiq
- **WebSocket:** Django Channels 4.0

**Directory Structure:**

```
OnlineJudge/
├── oj/                             # Django core config
│   ├── settings.py                 # Main Django settings
│   ├── production_settings.py       # Production overrides
│   ├── dev_settings.py             # Development overrides
│   ├── asgi.py                     # WebSocket ASGI app
│   ├── wsgi.py                     # WSGI app (legacy)
│   └── urls.py                     # URL routing
│
├── account/                        # User authentication & profiles
│   ├── models.py                   # User, Notification models
│   ├── views.py                    # Login, signup, profile endpoints
│   ├── serializers.py              # API serialization
│   ├── tasks.py                    # Dramatiq background tasks
│   ├── consumers.py                # WebSocket consumer (real-time notifications)
│   └── middleware.py               # Custom auth middleware
│
├── problem/                        # Problem management
│   ├── models.py                   # Problem, TestCase, Language models
│   ├── views.py                    # List, detail, create problem
│   ├── serializers.py              # Problem serialization
│   └── utils.py                    # Test case handling
│
├── submission/                     # Code submission handling
│   ├── models.py                   # Submission, Result models
│   ├── views.py                    # Submit code, fetch results
│   ├── serializers.py              # Submission serialization
│   └── utils.py                    # Result processing
│
├── contest/                        # Contest & competition system
│   ├── models.py                   # Contest, ContestProblem models
│   ├── views.py                    # Contest list, registration
│   ├── serializers.py              # Contest serialization
│   └── tasks.py                    # Contest notifications
│
├── discussion/                     # Discussion forums & threads
│   ├── models.py                   # Discussion, Reply, Vote models
│   ├── views.py                    # Thread CRUD operations
│   ├── serializers.py              # Discussion serialization
│   └── filters.py                  # Tag filtering, sorting
│
├── notification/                   # Real-time notifications
│   ├── models.py                   # Notification model
│   ├── views.py                    # Notification API endpoints
│   ├── serializers.py              # Notification serialization
│   └── consumers.py                # WebSocket for real-time updates
│
├── judge/                          # Judge server integration
│   ├── dispatcher.py               # Communication with judge servers
│   ├── languages.py                # Language configurations (C, C++, Python, etc.)
│   └── models.py                   # JudgeServer model
│
├── announcement/                   # System announcements
│   ├── models.py                   # Announcement model
│   └── views.py                    # Announcement endpoints
│
├── conf/                           # System configuration
│   ├── models.py                   # Config key-value store
│   └── views.py                    # Config management API
│
├── options/                        # User preferences
│   ├── models.py                   # User options
│   └── views.py                    # Options endpoints
│
├── utils/                          # Utility functions
│   ├── shortcuts.py                # get_env(), helpers
│   ├── decorators.py               # Custom decorators
│   └── constants.py                # System constants
│
├── deploy/                         # Production deployment files
│   ├── requirements.txt            # Python dependencies
│   ├── entrypoint.sh              # Container startup script
│   ├── health_check.py            # Service health check
│   ├── nginx/                      # Nginx reverse proxy config
│   │   ├── Dockerfile             # Nginx container
│   │   └── nginx.conf             # Routing & SSL config
│   ├── supervisord.conf           # Process management config
│   └── test_case_rsync/           # Test case sync utility
│
├── data/                           # Runtime data (volumes)
│   ├── postgres/                   # PostgreSQL database files
│   ├── test_case/                  # Test case files (by problem ID)
│   ├── log/                        # Application logs
│   ├── public/                     # Static files served by Nginx
│   │   ├── upload/                # User uploads (problem files)
│   │   ├── avatar/                # User avatars
│   │   └── static/                # Django static files (CSS, JS)
│   └── static/                     # Collected static files
│
├── manage.py                       # Django management CLI
├── Dockerfile                      # Backend Docker image
├── requirements.txt                # Python dependencies (base)
├── init_db.sh                      # Database initialization script
└── db.sqlite3                      # SQLite (dev only)
```

**Key Endpoints:**
```
/api/auth/login                    # User authentication
/api/auth/register                 # User registration
/api/problems/                     # List problems
/api/problems/{id}/                # Problem details
/api/submissions/                  # Submit code
/api/submissions/{id}/             # Submission results
/api/contests/                     # List contests
/api/discussion/                   # Discussion threads
/api/notifications/                # User notifications
/admin/                            # Django admin panel
/ws/notifications/                 # WebSocket for real-time updates
```

---

### 2. **OnlineJudgeFE/** (Frontend - Vue.js SPA)

**Tech Stack:**
- **Language:** JavaScript ES6 + Vue 2.5
- **Build Tool:** Webpack 3
- **UI Framework:** iView 2.13 + Element UI 2.3
- **HTTP Client:** Axios
- **State Management:** Vuex
- **Editor:** Monaco (code editor)
- **Styling:** LESS (CSS preprocessor)
- **Icons:** FontAwesome, Material Design Icons
- **Charts:** ECharts
- **Code Highlighting:** Highlight.js + KaTeX (math)

**Directory Structure:**

```
OnlineJudgeFE/
├── src/                            # Frontend source code
│   ├── pages/                      # Vue page components
│   │   ├── oj/                     # Public pages
│   │   │   ├── components/         # Reusable components
│   │   │   │   ├── NotificationBell.vue        # Real-time notifications
│   │   │   │   ├── DiscussionThreadList.vue    # Discussion forum
│   │   │   │   ├── ProblemList.vue             # Problem listing
│   │   │   │   ├── SubmissionView.vue          # Submission results
│   │   │   │   ├── ContestHome.vue             # Contest page
│   │   │   │   ├── CodeEditor.vue              # Monaco editor
│   │   │   │   └── [40+ other components]
│   │   │   ├── views/              # Page-level components
│   │   │   │   ├── problem/        # Problem browsing
│   │   │   │   ├── submission/     # Submit code
│   │   │   │   ├── contest/        # Contests
│   │   │   │   ├── discussion/     # Forums
│   │   │   │   └── dashboard/      # User dashboard
│   │   │   └── router/
│   │   │       └── routes.js       # Frontend routing config
│   │   │
│   │   └── admin/                  # Admin panel
│   │       ├── components/         # Admin components
│   │       ├── views/              # Admin pages
│   │       └── router/             # Admin routing
│   │
│   ├── components/                 # Global reusable components
│   │   ├── Header.vue              # Navigation bar
│   │   ├── Footer.vue              # Footer
│   │   ├── CodeBlock.vue           # Code display
│   │   └── ...
│   │
│   ├── store/                      # Vuex state management
│   │   ├── index.js                # Store initialization
│   │   ├── modules/                # Vuex modules
│   │   │   ├── user.js             # User state (auth, profile)
│   │   │   ├── problem.js          # Problem state
│   │   │   ├── submission.js       # Submission state
│   │   │   └── notification.js     # Notification state
│   │   └── mutations.js            # State mutations
│   │
│   ├── utils/                      # Utility functions
│   │   ├── api.js                  # Axios instance & interceptors
│   │   ├── constants.js            # Frontend constants
│   │   ├── filters.js              # Vue filters (time formatting, etc.)
│   │   └── helpers.js              # Helper functions
│   │
│   ├── plugins/                    # Vue plugins
│   │   ├── axios.js                # HTTP client setup
│   │   ├── highlight.js            # Code syntax highlighting
│   │   └── katex.js                # Math rendering
│   │
│   ├── styles/                     # Global styles
│   │   ├── main.less               # Main stylesheet
│   │   ├── variables.less          # Color/font variables
│   │   ├── mixins.less             # LESS mixins
│   │   └── theme.less              # Dark/light theme
│   │
│   ├── i18n/                       # Internationalization
│   │   ├── index.js                # i18n setup
│   │   ├── locales/                # Language files (en, zh, etc.)
│   │   └── messages.js             # Message strings
│   │
│   ├── assets/                     # Static assets
│   │   ├── images/                 # Images, logos
│   │   ├── fonts/                  # Custom fonts
│   │   └── icons/                  # Icon files
│   │
│   ├── App.vue                     # Root Vue component
│   └── main.js                     # Vue app entry point
│
├── build/                          # Webpack build configuration
│   ├── webpack.base.conf.js        # Base webpack config
│   ├── webpack.dev.conf.js         # Dev server config
│   ├── webpack.prod.conf.js        # Production build config
│   ├── webpack.dll.conf.js         # DLL plugin (vendor caching)
│   └── build.js                    # Build script
│
├── config/                         # Build configuration
│   ├── index.js                    # Webpack config entry
│   ├── dev.env.js                  # Dev environment vars
│   └── prod.env.js                 # Prod environment vars
│
├── deploy/                         # Deployment configuration
│   ├── Dockerfile                  # Frontend Docker image
│   └── nginx.conf                  # Nginx static serving config
│
├── public/                         # Static public files
│   └── index.html                  # HTML entry point
│
├── static/                         # Copied to build output
│   ├── js/                         # DLL bundled libraries
│   └── css/                        # Compiled stylesheets
│
├── dist/                           # Build output (gitignored)
│   ├── index.html                  # Built HTML
│   └── static/                     # Built JS/CSS/images
│
├── package.json                    # NPM dependencies
├── .babelrc                        # Babel transpiler config
├── .eslintrc.js                    # ESLint rules
├── .postcssrc.js                   # PostCSS config
└── Dockerfile.dev                  # Dev container
```

**Key Pages:**
```
/                                  # Homepage
/problems                          # Browse all problems
/problems/{id}                     # Problem details
/problems/{id}/submissions         # User submissions for problem
/submit                            # Code submission
/contests                          # List contests
/contests/{id}                     # Contest details
/discussions                       # Discussion forum
/dashboard                         # User dashboard
/profile/{username}                # User profile
/admin                             # Admin dashboard
```

---

### 3. **JudgeServer/** (Flask Judge Service)

**Tech Stack:**
- **Language:** Python 3
- **Framework:** Flask (lightweight HTTP server)
- **Execution:** Judger (C-based sandbox)
- **Communication:** REST API with Django backend

**Directory Structure:**

```
JudgeServer/
├── server/                         # Main judge service
│   ├── server.py                   # Flask app & main logic
│   ├── config.py                   # Judge configuration
│   ├── compiler.py                 # Language compilers (C, C++, Python, etc.)
│   ├── judge_client.py             # Judger library interface
│   ├── exception.py                # Custom exceptions
│   ├── logger.py                   # Logging setup
│   └── utils.py                    # Helper functions
│
├── client/                         # Client libraries
│   ├── Python/                     # Python client
│   ├── PHP/                        # PHP client
│   └── go/                         # Go client
│
├── Dockerfile                      # Judge server container
├── docker-compose.example.yml      # Example docker-compose for judge only
├── requirements.txt                # Python dependencies
├── run/                            # Runtime scripts
└── tests/                          # Test cases
```

**Endpoints:**
```
POST /judge                        # Submit code for judging
GET /server_info                   # Server info & stats
POST /compile_spj                  # Compile special judge
```

---

### 4. **Judger/** (C-based Sandbox)

**Tech Stack:**
- **Language:** C (kernel-level sandbox)
- **Build:** CMake
- **Purpose:** Secure code execution sandbox
- **Features:** Resource limits, system call filtering, privilege isolation

**Directory Structure:**

```
Judger/
├── src/                            # C source code
│   ├── main.c                      # Entry point
│   ├── runner.c                    # Execution runner
│   ├── killer.c                    # Process killer (timeout)
│   ├── logger.c                    # Logging
│   ├── child.c                     # Child process management
│   ├── rules/                      # Security rules
│   └── *.h                         # Header files
│
├── bindings/                       # Language bindings
│   ├── Python/                     # Python wrapper (ctypes)
│   ├── Lua/                        # Lua wrapper
│   └── NodeJS/                     # Node.js wrapper
│
├── tests/                          # Test suite
│   ├── Dockerfile-16.04            # Ubuntu 16.04 test container
│   ├── Dockerfile-18.04            # Ubuntu 18.04 test container
│   ├── runtest.sh                  # Test runner
│   └── test_src/                   # Test programs
│
├── demo/                           # Demo programs
│   ├── main.c                      # Demo judge program
│   ├── demo.py                     # Demo Python script
│   └── 1.in                        # Demo input file
│
├── CMakeLists.txt                  # Build configuration
└── README.md                       # Documentation
```

---

### 5. **LandingPage/** & **landing/**

**Purpose:** Marketing landing pages (separate from main app)

```
LandingPage/                       # React/HTML landing page
landing/                           # Static HTML landing site
├── index.html                     # Homepage
├── styles.css                     # Styling
├── nginx.conf                     # Nginx config for static serving
└── [Images & assets]
```

---

### 6. **framer/**

**Purpose:** Framer design component library

```
framer/                            # Framer.js prototypes
├── node_modules/                  # Dependencies
├── *.jsx                          # React component prototypes
└── package.json                   # NPM config
```

---

## 🔗 DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                     User's Browser                              │
│                    (OnlineJudgeFE)                              │
│   Homepage → Problems → Code Editor → Submit                    │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS
                           ▼
          ┌────────────────────────────────────┐
          │   Nginx Reverse Proxy              │
          │   (TLS termination, routing)       │
          └────────┬─────────────────┬─────────┘
                   │                 │
        ┌──────────▼──────┐  ┌──────▼──────────┐
        │                 │  │                 │
        │ /api/* → Django │  │ /ws/* → Django  │
        │ /admin → Django │  │ WebSocket       │
        │ / → Vue Frontend│  │ Channels        │
        └──────────┬──────┘  └──────┬──────────┘
                   │                │
                   └────────┬───────┘
                            │ HTTP
                            ▼
        ┌─────────────────────────────────┐
        │   Django Backend (Daphne)       │
        │   - REST API endpoints          │
        │   - WebSocket handler           │
        │   - Business logic              │
        └────────┬──────────┬─────────────┘
                 │          │
        ┌────────▼──┐   ┌───▼─────────────┐
        │ PostgreSQL│   │ Redis + Dramatiq│
        │ Database  │   │ Cache & Queue   │
        └───────────┘   └───┬─────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │ Dramatiq Worker       │
                │ Background tasks:     │
                │ - Emails              │
                │ - Notifications       │
                └──────────┬────────────┘
                           │
                           ▼
        ┌─────────────────────────────────┐
        │   Judge Server (Flask)          │
        │   - Receives submission         │
        │   - Compiles code               │
        │   - Executes with test cases    │
        └────────┬──────────────┬─────────┘
                 │              │
        ┌────────▼──┐   ┌───────▼───────┐
        │  Judger   │   │  Test Cases   │
        │(C Sandbox)│   │  (Read-only)  │
        └───────────┘   └───────────────┘
                            │
                            ▼ Results
                        ┌──────────┐
                        │ Submitted│
                        │ Back to  │
                        │ Django   │
                        └──────────┘
```

---

## 🛠️ DEPLOYMENT ARCHITECTURE

```
Production VPS (Single Server)
│
├─ PostgreSQL 16        (Port 5432, volumes)
├─ Redis 6              (Port 6379)
├─ Django Backend       (Daphne, Port 8000)
├─ Dramatiq Worker      (Background tasks)
├─ Judge Server         (Flask, Port 8080)
│  ├─ Judger Sandbox
│  └─ Test Cases
├─ Nginx                (Reverse proxy, Port 80/443)
│  ├─ TLS/SSL
│  └─ Static files
│
└─ Volumes:
   ├─ /data/postgres    (Database files)
   ├─ /data/test_case   (Problem test cases)
   ├─ /data/log         (All logs)
   └─ /data/public      (Uploads, avatars)
```

---

## 📊 DATABASE SCHEMA (Key Models)

```
PostgreSQL Tables:
├── account_user              (User accounts & profiles)
├── problem_problem           (Problem definitions)
├── problem_testcase          (Test cases per problem)
├── problem_language          (Supported languages)
├── submission                (User code submissions)
├── submission_result         (Execution results)
├── contest                   (Contest metadata)
├── contest_problem           (Problems in contest)
├── discussion_thread         (Forum threads)
├── discussion_reply          (Thread replies)
├── notification              (User notifications)
├── judge_judgeserver         (Judge server registry)
└── [20+ other tables]
```

---

## 🚀 BUILD & DEPLOYMENT PROCESS

```
1. Docker Build Stage
   ├─ OnlineJudge/Dockerfile      → oj-backend:latest
   ├─ OnlineJudgeFE/deploy/       → Builds Vue, then Nginx
   ├─ JudgeServer/Dockerfile      → oj-judge-server:local
   └─ OnlineJudge/deploy/nginx/   → oj-nginx:latest

2. Docker Compose Orchestration
   ├─ Pulls base images (postgres:16, redis:6, nginx:1.25)
   ├─ Starts all services in network (oj-network)
   └─ Mounts volumes for persistence

3. Runtime Startup
   ├─ Database migrations (manage.py migrate)
   ├─ Static file collection (collectstatic)
   ├─ Superuser creation (createsuperuser)
   └─ All services online
```

---

## 🔐 SECURITY LAYERS

```
1. Nginx (Reverse Proxy)
   ├─ TLS/SSL encryption
   ├─ Rate limiting
   └─ DDoS protection

2. Django Backend
   ├─ CSRF protection
   ├─ SQL injection prevention (ORM)
   ├─ XSS protection
   └─ Authentication/Authorization

3. Judger Sandbox
   ├─ Linux seccomp filters
   ├─ Resource limits (CPU, memory)
   ├─ System call restrictions
   └─ Privilege isolation (non-root)

4. Judge Server
   ├─ Token authentication
   ├─ Input validation
   └─ Secure compilation
```

---

## 📦 DEPENDENCIES SUMMARY

### **Backend (OnlineJudge/)**
- Django 5.1.3
- Django REST Framework 3.15.2
- Django Channels 4.0.0 (WebSocket)
- Django Dramatiq 0.11.6 (Background tasks)
- Dramatiq 1.16.0 (Task queue)
- Gunicorn 21.2.0 (Production server)
- Daphne 4.0.0 (ASGI server)
- PostgreSQL psycopg2-binary 2.9.11
- Redis 5.0.0
- Pillow (Image processing)
- Bleach (HTML sanitization)

### **Frontend (OnlineJudgeFE/)**
- Vue 2.5
- iView 2.13.0 (UI component library)
- Element UI 2.3.7 (Additional UI components)
- Axios 0.18.0 (HTTP client)
- Webpack 3 (Module bundler)
- Babel 6 (JavaScript transpiler)
- Highlight.js 9.12.0 (Code syntax)
- KaTeX 0.10.0 (Math rendering)
- ECharts 3.8.5 (Charts)
- Monaco Editor (Code editor)
- LESS 3.8.1 (CSS preprocessor)

### **Judge (JudgeServer/ + Judger/)**
- Flask (HTTP framework)
- Judger (C binary - custom compiled)
- CMake (Build system)

---

## 📝 CONFIGURATION FILES

```
Root Level:
├── .env                    # Production environment variables
├── .env.example            # Template for .env
├── docker-compose.yml      # Production orchestration
├── docker-compose.dev.yml  # Development orchestration
├── Dockerfile              # (Backend) - defined in OnlineJudge/
├── startup.sh              # Production start script
└── startup-dev.sh          # Development start script

OnlineJudge/:
├── oj/settings.py          # Core Django config
├── oj/production_settings.py
├── oj/dev_settings.py
├── oj/asgi.py              # WebSocket config
├── deploy/requirements.txt  # Python dependencies
├── deploy/entrypoint.sh    # Container startup
├── deploy/supervisord.conf # Process manager
└── deploy/nginx/nginx.conf # Reverse proxy config

OnlineJudgeFE/:
├── build/webpack.*.conf.js # Build configs
├── config/index.js         # Build settings
├── package.json            # NPM dependencies
├── .babelrc                # Transpiler config
└── .eslintrc.js            # Linting rules
```

---

## 🔄 SCALING PATH

```
Phase 1: Development
└─ Single machine
   ├─ All services in docker-compose
   └─ SQLite optional for quick testing

Phase 2: Small Deployment (1-100 users)
└─ Single VPS (2 CPU, 4GB RAM)
   ├─ PostgreSQL + Redis + Django + Judge
   └─ 1 judge server

Phase 3: Growth (100-1000 users)
└─ Main VPS (4 CPU, 8GB RAM)
   ├─ Django + PostgreSQL + Redis
   └─ 2-3 judge servers (same VPS)

Phase 4: High Traffic (1000+ users)
└─ Multiple VPS
   ├─ Main server (Django + DB + Redis)
   ├─ Judge cluster (4-8 judge servers)
   └─ Optional: Load balancer + CDN
```

---

## 🎯 KEY FILES TO KNOW

**Essential for deployment:**
- `docker-compose.yml` - Production setup
- `OnlineJudge/deploy/requirements.txt` - Backend dependencies
- `OnlineJudgeFE/package.json` - Frontend dependencies
- `.env.example` - Configuration template
- `OnlineJudge/manage.py` - Django CLI
- `startup.sh` - Production startup

**Essential for development:**
- `docker-compose.dev.yml` - Dev environment
- `startup-dev.sh` - Quick dev start
- `OnlineJudgeFE/package.json` - Frontend dev server
- `OnlineJudge/oj/dev_settings.py` - Dev config

**Documentation:**
- `DEPLOYMENT_GUIDE.md` - Step-by-step deployment
- `README.md` - Project overview
- `FOLDER_STRUCTURE.md` - This file!

---

## ✅ QUICK REFERENCE

| Component | Language | Purpose | Port |
|-----------|----------|---------|------|
| OnlineJudge | Python | REST API + WebSocket | 8000 |
| OnlineJudgeFE | JavaScript/Vue | Web interface | 8080 (via Nginx) |
| JudgeServer | Python/Flask | Code execution | 8080 |
| Judger | C | Sandbox execution | - |
| PostgreSQL | SQL | Data storage | 5432 |
| Redis | In-memory | Cache + Queue | 6379 |
| Nginx | Conf | Reverse proxy | 80/443 |
| Dramatiq | Python | Background tasks | - |

---

**End of Folder Structure Documentation**
