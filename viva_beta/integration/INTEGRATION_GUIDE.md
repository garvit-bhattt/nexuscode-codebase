# AI Viva System - Integration Guide

## How to integrate this beta into the main NexusCode Judge System

### 1. Backend Integration

Add the `viva` app to the Django project:

**Step 1: Copy the app**
```bash
cp -r viva_beta/backend/viva /path/to/OnlineJudge/OnlineJudge/OnlineJudge/
```

**Step 2: Register in settings.py**
```python
# In OnlineJudge/OnlineJudge/OnlineJudge/oj/settings.py

LOCAL_APPS = [
    # ... existing apps
    'viva',
]
```

**Step 3: Add routes to urls.py**
```python
# In OnlineJudge/OnlineJudge/OnlineJudge/oj/urls.py

urlpatterns = [
    # ... existing urls
    re_path(r"^api/", include("viva.urls")),
]
```

**Step 4: Install dependencies**
```bash
pip install -r viva_beta/backend/requirements.txt
```

**Step 5: Download a GGUF model**
```bash
mkdir -p /models
wget -O /models/llama-3.1-8b-instruct.Q4_K_M.gguf \
  https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf
```

**Step 6: Configure in .env**
```
VIVA_MODELS_DIR=/models
VIVA_MODEL_NAME=llama-3.1-8b-instruct.Q4_K_M.gguf
```

**Step 7: Run migrations**
```bash
python manage.py makemigrations viva
python manage.py migrate viva
```

### 2. Frontend Integration

**Step 1: Copy Vue components**
```bash
cp -r viva_beta/frontend/src/pages/mentor/*  /path/to/OnlineJudgeFE/src/pages/oj/views/viva/mentor/
cp -r viva_beta/frontend/src/pages/student/*  /path/to/OnlineJudgeFE/src/pages/oj/views/viva/student/
cp -r viva_beta/frontend/src/components/*     /path/to/OnlineJudgeFE/src/components/viva/
cp -r viva_beta/frontend/src/store/viva.js    /path/to/OnlineJudgeFE/src/store/modules/
cp -r viva_beta/frontend/src/router/viva.js   /path/to/OnlineJudgeFE/src/router/
cp -r viva_beta/frontend/src/api/viva.js      /path/to/OnlineJudgeFE/src/api/
```

**Step 2: Register the Vuex module**
```javascript
// In OnlineJudgeFE/src/store/index.js
import viva from './modules/viva'

const store = new Vuex.Store({
  modules: {
    // ... existing modules
    viva
  }
})
```

**Step 3: Add routes**
```javascript
// In OnlineJudgeFE/src/pages/oj/router/index.js
import vivaRoutes from '@/router/viva'

const router = new VueRouter({
  routes: [
    // ... existing routes
    ...vivaRoutes
  ]
})
```

**Step 4: Install moment.js (if not present)**
```bash
npm install moment --save
```

### 3. Environment Variables

Add to `.env`:
```
# Path to directory containing GGUF model files
VIVA_MODELS_DIR=/models

# Default model filename (optional - can set per-session in UI)
VIVA_MODEL_NAME=llama-3.1-8b-instruct.Q4_K_M.gguf

# LlamaIndex persistence directory for RAG indexes
VIVA_INDEX_DIR=/data/viva/index

# No API keys needed. Everything is local.
```

### 4. Proctor App Integration

The existing NexusCode Proctor (Tauri) app can be reused with minimal changes:

1. Add a "Viva" section to the proctor app that connects to `/api/viva/` endpoints
2. Use the same `ContestAttempt`-style heartbeat/violation tracking (already built into `VivaParticipant`)
3. The proctor app launch token flow already exists

### 5. Verifying Integration

1. Run backend: `python manage.py runserver`
2. Run frontend: `npm run dev`
3. Visit `/viva` for mentor dashboard
4. Visit `/viva/student` for student view

### 6. Database Schema

See `integration/migrations/initial_schema.sql` for the complete schema.

For Django migrations, simply run:
```bash
python manage.py makemigrations viva
python manage.py migrate viva
```
