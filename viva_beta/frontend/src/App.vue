<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
:root {
  --primary: #6366f1;
  --primary-hover: #5558e6;
  --white: #ffffff;
  --slate: #94a3b8;
  --deep-black: #050505;
  --dark-zinc: #0d0d0d;
  --midnight: #121212;
  --danger: #ef4444;
  --amber: #fbbf24;
  --yellow: #facc15;
  --cyan: #60a5fa;
  --oxblood: #2d0a0a;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--deep-black);
  color: var(--slate);
  -webkit-font-smoothing: antialiased;
}

#app {
  min-height: 100vh;
  background: var(--deep-black);
}

/* Card-like container */
.card {
  background: var(--midnight);
  border: 1px solid #1e1e1e;
  border-radius: 12px;
  padding: 24px;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary {
  background: var(--primary);
  color: var(--white);
}
.btn-primary:hover { background: var(--primary-hover); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-ghost {
  background: transparent;
  color: var(--slate);
  border: 1px solid #2a2a2a;
}
.btn-ghost:hover { border-color: var(--primary); color: var(--white); }

/* Inputs */
.input {
  width: 100%;
  padding: 12px 16px;
  background: var(--dark-zinc);
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  color: var(--white);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}
.input:focus { border-color: var(--primary); }
.input::placeholder { color: #555; }
textarea.input { resize: vertical; min-height: 80px; font-family: inherit; line-height: 1.5; }

/* Tags */
.tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
.tag-success { background: rgba(34,197,94,0.15); color: #22c55e; }
.tag-warning { background: rgba(251,191,36,0.15); color: var(--amber); }
.tag-danger { background: rgba(239,68,68,0.15); color: var(--danger); }
.tag-info { background: rgba(96,165,250,0.15); color: var(--cyan); }

/* Table */
.table {
  width: 100%;
  border-collapse: collapse;
}
.table th, .table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #1e1e1e;
  font-size: 13px;
}
.table th {
  color: var(--slate);
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.05em;
}
.table td { color: #ccc; }
.table tr:hover td { background: rgba(99,102,241,0.04); }

/* Alerts */
.alert {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}
.alert-info { background: rgba(96,165,250,0.1); border: 1px solid rgba(96,165,250,0.2); color: var(--cyan); }
.alert-warning { background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.2); color: var(--amber); }
.alert-success { background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.2); color: #22c55e; }
.alert-danger { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: var(--danger); }

/* Typography */
h1, h2, h3, h4 { color: var(--white); margin: 0 0 8px; }
h1 { font-size: 24px; }
h2 { font-size: 20px; }
h3 { font-size: 16px; }
p { margin: 0 0 8px; line-height: 1.6; }

/* Layout helpers */
.text-center { text-align: center; }
.mt-16 { margin-top: 16px; }
.mt-24 { margin-top: 24px; }
.mb-16 { margin-bottom: 16px; }
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-center { justify-content: center; }
.gap-8 { gap: 8px; }
.gap-12 { gap: 12px; }
.max-w-600 { max-width: 600px; }
.mx-auto { margin-left: auto; margin-right: auto; }

/* Loading spinner */
.spinner {
  display: inline-block;
  width: 32px;
  height: 32px;
  border: 3px solid #2a2a2a;
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Scrollbar */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #3a3a3a; }
</style>
