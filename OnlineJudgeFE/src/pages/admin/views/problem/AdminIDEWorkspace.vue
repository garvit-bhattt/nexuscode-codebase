<template>
  <div class="admin-ide-workspace">
    <header class="nexus-header">
      <div class="brand">
        <div class="logo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
        </div>
        <div class="brand-text">
          <span class="nexus">NEXUS</span>
          <span class="view-tag">ADMIN WORKSPACE</span>
        </div>
        <!-- Sync Status Indicator -->
        <div class="sync-badge" :class="{ 'is-dirty': isDirty, 'is-saving': saving }">
          <div class="dot"></div>
          <span>{{ saving ? 'SYNCING...' : (isDirty ? 'UNSAVED' : 'CLOUD SYNCED') }}</span>
        </div>
      </div>

      <div class="header-center">
        <!-- Intelligent Layout Controller -->
        <div class="layout-orchestrator">
          <button class="orchestra-btn" :class="{ active: showExplorer }" @click="showExplorer = !showExplorer" title="Toggle File Explorer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
          </button>
          <button class="orchestra-btn" :class="{ active: showEditor }" @click="showEditor = !showEditor" title="Toggle Code Editor">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
          </button>
          <button class="orchestra-btn" :class="{ active: showTerminal }" @click="showTerminal = !showTerminal" title="Toggle System Terminal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
          </button>
          <button class="orchestra-btn" :class="{ active: showPreview }" @click="showPreview = !showPreview" title="Toggle Live Preview">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          </button>
        </div>
      </div>

      <div class="header-actions">
        <button class="nexus-btn sync" @click="saveAndSync" :disabled="saving || !problemLoaded">
          <div class="btn-glow"></div>
          <svg v-if="!saving" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <svg v-else class="ivu-load-loop" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line></svg>
          <span>{{ saving ? 'SYNCING...' : 'SAVE TO CLOUD' }}</span>
        </button>

        <button class="nexus-btn exit" @click.stop.prevent="resetWorkspace" title="Wipe all local files and start fresh">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 107.7 0 0 0-7 3"></path><path d="M3 3v9h9"></path></svg>
          <span>RESET</span>
        </button>

        <button class="nexus-btn exit" @click="closeIDE">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          <span>EXIT</span>
        </button>
      </div>
    </header>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 24px;background:linear-gradient(90deg, rgba(99, 102, 241, 0.12), rgba(244, 63, 94, 0.12));border-bottom:var(--nexus-border-width) solid rgba(255,255,255,0.08);color:rgba(255,255,255,0.82);font-size:13px;line-height:1.5;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <strong style="color:#fff;">Node.js problem rules:</strong>
        <span>Starter files are student-visible. Hidden tests stay in <strong>judge_suite</strong>. Keep a root-level <strong>test.js</strong> in the hidden suite.</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;">
        <span style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;border:var(--nexus-border-width) solid rgba(255,255,255,0.12);font-size:11px;font-weight:800;letter-spacing:0.4px;text-transform:uppercase;background:rgba(99, 102, 241, 0.12);color:#c7d2fe;">template_files</span>
        <span style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;border:var(--nexus-border-width) solid rgba(255,255,255,0.12);font-size:11px;font-weight:800;letter-spacing:0.4px;text-transform:uppercase;background:rgba(16, 185, 129, 0.12);color:#a7f3d0;">judge_suite</span>
        <span style="display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;border:var(--nexus-border-width) solid rgba(255,255,255,0.12);font-size:11px;font-weight:800;letter-spacing:0.4px;text-transform:uppercase;background:rgba(244, 63, 94, 0.12);color:#fecdd3;">test.js required</span>
      </div>
    </div>

    <main class="main-content">
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <span>Loading problem data...</span>
      </div>
      <AdminWebContainerIDE
        v-if="vfsReady"
        :initial-files="initialVfs"
        base-env="Node.js 20"
        @change="onFileChange"
        :show-explorer.sync="showExplorer"
        :show-editor.sync="showEditor"
        :show-terminal.sync="showTerminal"
        :show-preview.sync="showPreview"
      />
    </main>
  </div>
</template>

<script>
import api from '../../api'
import AdminWebContainerIDE from '../../components/AdminWebContainerIDE.vue'
import { buildHelloNexusJudgeSuite, buildHelloNexusStarterFiles } from './nodeProblemScaffold.js'

export default {
  name: 'AdminIDEWorkspace',
  components: { AdminWebContainerIDE },
  props: {
    problem: { type: Object, required: false }
  },
  data() {
    return {
      saving: false,
      loading: false,
      vfsReady: false,
      showExplorer: true,
      showEditor: true,
      showTerminal: true,
      showPreview: true,
      initialVfs: {},
      currentFiles: {},
      isDirty: false,
      saveDebounce: null,
      fetchedProblem: null
    }
  },
  computed: {
    currentProblem() {
      return this.fetchedProblem || this.problem || {}
    },
    problemLoaded() {
      return !!(this.currentProblem && this.currentProblem.id)
    }
  },
  async mounted() {
    // Always fetch from API when accessing via route — this is the key fix.
    // The router loads this component directly, so `problem` prop is NEVER passed.
    if (this.$route.params.problemId) {
      await this.fetchProblem();
    }
    window.addEventListener('beforeunload', this.handleBeforeUnload);
    this.prepareVfs();
  },
  watch: {
    problem: {
      handler(newVal) {
        if (newVal && Object.keys(newVal).length > 0) {
          this.prepareVfs();
        }
      },
      deep: true
    }
  },
  methods: {
    async fetchProblem() {
      this.loading = true;
      try {
        const problemId = this.$route.params.problemId;
        const contestId = this.$route.params.contestId;
        const func = contestId ? 'getContestProblem' : 'getProblem';
        const res = await api[func](problemId);
        this.fetchedProblem = res.data.data;
        console.log('[AdminIDE] Fetched problem:', this.fetchedProblem.title, '(id:', this.fetchedProblem.id, ')');
      } catch (err) {
        console.error('[AdminIDE] Failed to fetch problem:', err);
        this.$Message.error("Failed to load problem data. Check the problem ID.");
      } finally {
        this.loading = false;
      }
    },
    getWorkspaceDraftKey() {
      const contestId = this.$route.params.contestId || 'global';
      const problemId = this.$route.params.problemId || (this.currentProblem && this.currentProblem.id) || 'unknown';
      return `admin-ide-draft:${contestId}:${problemId}`;
    },
    loadWorkspaceDraft() {
      try {
        const raw = localStorage.getItem(this.getWorkspaceDraftKey());
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed.currentFiles !== 'object' || parsed.currentFiles === null) return null;
        return parsed.currentFiles;
      } catch (err) {
        console.warn('[AdminIDE] Failed to load draft workspace:', err);
        return null;
      }
    },
    persistWorkspaceDraft() {
      try {
        localStorage.setItem(this.getWorkspaceDraftKey(), JSON.stringify({
          updatedAt: Date.now(),
          currentFiles: this.currentFiles
        }));
      } catch (err) {
        console.warn('[AdminIDE] Failed to persist draft workspace:', err);
      }
    },
    clearWorkspaceDraft() {
      try {
        localStorage.removeItem(this.getWorkspaceDraftKey());
      } catch (err) {
        console.warn('[AdminIDE] Failed to clear draft workspace:', err);
      }
    },
    prepareVfs() {
      const draftFiles = this.loadWorkspaceDraft();
      var parseData = (data) => {
        if (typeof data === 'string' && data.trim()) {
          try { return JSON.parse(data) } catch (e) { return {} }
        }
        return data || {}
      };
      if (draftFiles !== null) {
        this.currentFiles = { ...draftFiles };
        this.isDirty = true;
      } else {
        var template = parseData(this.currentProblem.template_files);
        var suite = parseData(this.currentProblem.judge_suite);

        // --- AUTO-REPAIR CORRUPTED DATA ---
        // If we detect numerical-only keys (index characters) or an insane number of files (600+)
        // it's likely the double-stringification bug we fixed earlier. Purge it to allow boot.
        const isCorrupted = (obj) => {
          const keys = Object.keys(obj);
          if (keys.length > 100) {
            // Check if keys are mostly numbers (string index pattern)
            const numericKeys = keys.filter(k => !isNaN(k)).length;
            if (numericKeys / keys.length > 0.8) return true;
          }
          return false;
        };

        if (isCorrupted(template) || isCorrupted(suite)) {
          console.warn('[AdminIDE] Corrupted data detected. Auto-repairing and syncing...', Object.keys(template).length);
          template = {};
          suite = {};
          // Flag that we need an immediate cloud sync to clean the DB
          this.$nextTick(() => {
            this.$message.warning('Corrupted data detected. Auto-repairing...');
            this.saveAndSync(); 
          });
        }
        // ----------------------------------

        this.currentFiles = {};
        
        if (Object.keys(template).length === 0 && Object.keys(suite).length === 0) {
          this.currentFiles = {
            ...buildHelloNexusStarterFiles(),
            ...buildHelloNexusJudgeSuite()
          };
        }

        Object.keys(template).forEach((p) => { this.currentFiles[p] = template[p] });
        Object.keys(suite).forEach((p) => { this.currentFiles[p] = suite[p] });
      }

      const vfs = {};
      for (const [path, content] of Object.entries(this.currentFiles)) {
        const parts = path.split('/');
        let current = vfs;
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          if (i === parts.length - 1) {
            current[part] = { file: { contents: content } };
          } else {
            if (!current[part]) current[part] = { directory: {} };
            current = current[part].directory;
          }
        }
      }
      this.initialVfs = vfs;

      if (draftFiles !== null) {
        this.$nextTick(() => {
          if (this.problemLoaded && !this.loading && !this.saving) {
            this.saveAndSync();
          }
        });
      }
      
      if (this.currentProblem.id || Object.keys(this.currentFiles).length > 0) {
        this.vfsReady = true;
      }
    },
    onFileChange(updates) {
      if (!updates || typeof updates !== 'object') return;
      // Full replace so additions & deletions are tracked correctly
      this.currentFiles = { ...updates };
      this.isDirty = true;
      this.persistWorkspaceDraft();
      
      // Auto-Sync Logic (Debounced)
      if (this.saveDebounce) clearTimeout(this.saveDebounce);
      this.saveDebounce = setTimeout(() => {
        if (this.problemLoaded && !this.loading) {
          this.saveAndSync();
        }
      }, 2500);
    },
    isJudgeSuiteFile(path) {
      const normalizedPath = String(path || '').replace(/\\/g, '/').replace(/^\.\//, '');
      if (!normalizedPath) return false;

      if (normalizedPath === 'test.js' || normalizedPath === 'test.mjs' || normalizedPath === 'test.cjs') {
        return true;
      }

      if (normalizedPath.startsWith('judge_suite/')) return true;
      if (normalizedPath.startsWith('__tests__/') || normalizedPath.includes('/__tests__/')) return true;
      if (normalizedPath.startsWith('tests/') || normalizedPath.includes('/tests/')) return true;

      return /(^|\/)[^/]+\.(test|spec)\.[^/]+$/.test(normalizedPath);
    },
    normalizeJudgeSuitePath(path) {
      const normalizedPath = String(path || '').replace(/\\/g, '/').replace(/^\.\//, '');
      if (normalizedPath.startsWith('judge_suite/')) {
        return normalizedPath.slice('judge_suite/'.length);
      }
      return normalizedPath;
    },
    async saveAndSync() {
      if (!this.problemLoaded) {
        this.$message.error('Problem data not loaded. Cannot save.');
        return;
      }
      this.saving = true;
      this.isDirty = false;
      try {
        const parseData = (data) => {
          if (typeof data === 'string' && data.trim()) {
            try {
              return JSON.parse(data)
            } catch (err) {
              return {}
            }
          }
          return data && typeof data === 'object' ? data : {}
        }

        const templateFiles = {};
        const judgeSuite = {};
        Object.keys(this.currentFiles).forEach((p) => {
          const content = this.currentFiles[p];
          if (this.isJudgeSuiteFile(p)) {
            judgeSuite[this.normalizeJudgeSuitePath(p)] = content;
          } else {
            templateFiles[p] = content;
          }
        });

        const seedTemplateFiles = parseData(this.currentProblem.template_files)
        const seedJudgeSuite = parseData(this.currentProblem.judge_suite)

        if (Object.keys(templateFiles).length === 0 && Object.keys(seedTemplateFiles).length > 0) {
          Object.assign(templateFiles, seedTemplateFiles)
        }
        if (Object.keys(templateFiles).length === 0) {
          Object.assign(templateFiles, buildHelloNexusStarterFiles())
        }
        if (Object.keys(judgeSuite).length === 0 && Object.keys(seedJudgeSuite).length > 0) {
          Object.assign(judgeSuite, seedJudgeSuite)
        }
        if (Object.keys(judgeSuite).length === 0) {
          Object.assign(judgeSuite, buildHelloNexusJudgeSuite())
        }

        // Build a MINIMAL payload with only the fields the backend serializer requires,
        // populated from the fetched problem data. This avoids sending stale/corrupted nested objects.
        const prob = this.currentProblem;
        const payload = {
          id: prob.id,
          _id: prob._id,
          title: prob.title,
          description: prob.description || '',
          input_description: prob.input_description || '',
          output_description: prob.output_description || '',
          time_limit: prob.time_limit,
          memory_limit: prob.memory_limit,
          visible: prob.visible,
          difficulty: prob.difficulty,
          share_submission: prob.share_submission,
          languages: (prob.languages || []).filter(l => l !== 'Project' && l !== 'project'),
          tags: (prob.tags || []).map(t => typeof t === 'object' ? t.name : t),
          samples: prob.samples || [],
          test_case_id: prob.test_case_id || '',
          test_case_score: prob.test_case_score || [],
          rule_type: prob.rule_type,
          spj: prob.spj || false,
          spj_language: prob.spj_language || '',
          spj_code: prob.spj_code || '',
          spj_compile_ok: prob.spj_compile_ok || false,
          source: prob.source || '',
          hint: prob.hint || '',
          editorial: prob.editorial || '',
          io_mode: prob.io_mode,
          template: prob.template || {},
          problem_type: prob.problem_type || 'dsa',
          base_environment: prob.base_environment || 'Node.js 20',
          // These are the IDE files we're saving
          template_files: templateFiles,
          judge_suite: judgeSuite
        };

        // Add contest_id if this is a contest problem
        if (this.$route.params.contestId) {
          payload.contest_id = parseInt(this.$route.params.contestId);
        }

        console.log('[AdminIDE] Saving payload for problem:', payload.title, '(id:', payload.id, ')');

        const func = this.$route.params.contestId ? 'editContestProblem' : 'editProblem';
        await api[func](payload);
        this.clearWorkspaceDraft();
        this.$message.success('Files saved to cloud successfully!');
      } catch (err) {
        console.error('[AdminIDE] Save failed:', err);
        const msg = err && err.data && err.data.data ? err.data.data : (err.message || 'Unknown error');
        this.$message.error('Save failed: ' + msg);
      } finally {
        this.saving = false;
      }
    },
    resetWorkspace() {
          this.$confirm('Are you sure? This will wipe ALL files in this IDE and reset to a default Node.js workspace. You will need to click "SAVE TO CLOUD" afterward to persist.', 'Force Reset Workspace', {
        confirmButtonText: 'Yes, Reset',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(() => {
        this.currentFiles = {
          'index.js': '// Nexus Admin - Clean Slate\nconsole.log("System Initialized");\n',
          'test.js': '// Hidden Node.js test entry point.\n// Keep assertions here for the judge runner.\n',
          'package.json': JSON.stringify({
            name: 'nexus-project',
            version: '1.0.0',
            type: 'module',
            dependencies: {}
          }, null, 2)
        };
        this.isDirty = true;
        this.persistWorkspaceDraft();
        // Trigger a re-boot
        this.vfsReady = false;
        this.$nextTick(() => { 
          this.vfsReady = true; 
          // Auto-save the reset state to the cloud immediately!
          this.$nextTick(() => { this.saveAndSync(); });
        });
        this.$message.success('Workspace Reset & Cloud Syncing...');
      }).catch(() => {});
    },
    handleBeforeUnload() {
      if (this.saveDebounce) {
        clearTimeout(this.saveDebounce);
        this.saveDebounce = null;
      }
      if (this.isDirty) {
        this.persistWorkspaceDraft();
      }
    },
    closeIDE() {
      this.$emit('close');
      // Also navigate back if routed
      if (this.$route.params.problemId) {
        const contestId = this.$route.params.contestId;
        if (contestId) {
          this.$router.push({ name: 'contest-problem-list', params: { contestId } });
        } else {
          this.$router.push({ name: 'problem-list' });
        }
      }
    }
  },
  beforeDestroy() {
    if (this.saveDebounce) {
      clearTimeout(this.saveDebounce);
      this.saveDebounce = null;
    }
    if (this.isDirty) {
      this.persistWorkspaceDraft();
    }
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  }
}
</script>

<style lang="less" scoped>
.admin-ide-workspace {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  flex-direction: column;
  background: #000;
  z-index: 1500;
  font-family: 'Outfit', 'Inter', system-ui, sans-serif;

  .nexus-header {
    height: 64px;
    background: rgba(10, 10, 12, 0.8);
    backdrop-filter: blur(16px) saturate(180%);
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 10;

    .brand {
      display: flex;
      align-items: center;
      gap: 14px;

      .logo {
        width: 36px;
        height: 36px;
        background: linear-gradient(135deg, #f43f5e, #818cf8);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 20px rgba(244, 63, 94, 0.25);
        color: #fff;
      }

      .brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.1;
        
        .nexus {
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 2.5px;
          background: linear-gradient(90deg, #fff, rgba(255,255,255,0.7));
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .view-tag {
          font-size: 8px;
          font-weight: 800;
          color: #f43f5e;
          letter-spacing: 1.5px;
          margin-top: 2px;
        }
      }

      .sync-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 8px;
        background: rgba(255, 255, 255, 0.05);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        border-radius: 100px;
        margin-left: 14px;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.5px;
        color: rgba(255, 255, 255, 0.4);
        transition: all 0.3s ease;

        .dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #10b981; // Green for synced
          box-shadow: 0 0 5px rgba(16, 185, 129, 0.5);
        }

        &.is-dirty {
          color: #fbbf24;
          border-color: rgba(251, 191, 36, 0.3);
          .dot { 
            background: #fbbf24;
            box-shadow: 0 0 5px rgba(251, 191, 36, 0.5);
            animation: nexus-flicker 1s infinite;
          }
        }

        &.is-saving {
          color: #6366f1;
          border-color: rgba(99, 102, 241, 0.3);
          .dot {
            background: #6366f1;
            box-shadow: 0 0 8px rgba(99, 102, 241, 0.8);
          }
        }
      }
    }

    .header-center {
      .layout-orchestrator {
        display: flex;
        align-items: center;
        background: rgba(255, 255, 255, 0.03);
        padding: 6px 12px;
        border-radius: 12px;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
        gap: 10px;

        .orchestra-btn {
          width: 36px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.3);
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          
          &:hover { 
            color: #fff; 
            background: rgba(255, 255, 255, 0.05); 
          }
          
          &.active {
            color: #fff;
            background: #6366f1;
            box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);
          }
        }
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;

      .nexus-btn {
        height: 36px;
        padding: 0 16px;
        border-radius: 8px;
        border: none;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 1px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;

        &.sync {
          background: #fff;
          color: #000;
          &:hover:not(:disabled) {
            box-shadow: 0 0 25px rgba(255, 255, 255, 0.3);
            transform: translateY(-1px);
          }
          &:disabled { opacity: 0.5; cursor: not-allowed; }
        }

        &.exit {
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.8);
          border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
          &:hover {
            background: rgba(255, 255, 255, 0.1);
            color: #fff;
          }
        }
      }
    }
  }

  .main-content {
    flex: 1;
    background: #000;
    overflow: hidden;
    padding: 0;
    position: relative;
  }

  .loading-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background: rgba(0, 0, 0, 0.9);
    z-index: 100;
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
    font-weight: 500;

    .loading-spinner {
      width: 32px;
      height: 32px;
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
  }
}

// Global animation for loading
.ivu-load-loop {
  animation: ani-load-loop 1s linear infinite;
}
@keyframes ani-load-loop {
  from { transform: rotate(0deg); }
  50% { transform: rotate(180deg); }
  to { transform: rotate(360deg); }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
