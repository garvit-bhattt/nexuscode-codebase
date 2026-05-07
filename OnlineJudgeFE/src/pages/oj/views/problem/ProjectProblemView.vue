<template>
  <div class="project-problem-view">
    <!-- Nexus Dock (Far Left icon rail) -->
    <div class="nexus-dock">
      <!-- Problem Description (Overview) -->
      <div 
        class="dock-item" 
        :class="{ active: activeTab === 'description' }"
        @click="selectSidebarTab('description')"
        title="Insight"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
      </div>

      <!-- File System -->
      <div 
        class="dock-item" 
        :class="{ active: activeTab === 'explorer' }"
        @click="selectSidebarTab('explorer')"
        title="Explorer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/></svg>
      </div>

      <!-- Test Cases -->
      <div 
        class="dock-item" 
        :class="{ active: activeTab === 'tasks' }"
        @click="selectSidebarTab('tasks')"
        title="Test Cases"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
        <div class="task-badge" v-if="completedTasks > 0"></div>
      </div>

      <div class="dock-spacer"></div>

      <div
        class="dock-item"
        :class="{ active: workspacePanels.editor }"
        @click="toggleWorkspacePanel('editor')"
        title="Editor"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
      </div>

      <div
        class="dock-item"
        :class="{ active: workspacePanels.terminal }"
        @click="toggleWorkspacePanel('terminal')"
        title="Terminal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
      </div>

      <div
        class="dock-item"
        :class="{ active: workspacePanels.preview }"
        @click="toggleWorkspacePanel('preview')"
        title="Preview"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M8 21h8"></path><path d="M12 15v2"></path></svg>
      </div>
    </div>

    <!-- Integrated Side Panel -->
    <div class="side-panel" v-if="panelVisible" :style="{ width: sidePanelWidth + 'px' }">
      <div class="panel-header">
        <span class="panel-title">{{ activeTabTitle }}</span>
        <div class="panel-actions">
          <span class="panel-count">{{ totalTasks }} testcases</span>
          <svg @click="toggleInsightPanel" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pin-icon"><path d="M21 10c0 7-9 11-9 11s-9-4-9-11a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      </div>

      <div class="panel-content nexus-scrollbar">
        <!-- Tab: Description -->
        <div v-if="activeTab === 'description'" class="tab-content description-tab">
          <h1 class="problem-title">{{ problem.title }}</h1>
          <div class="drawer-info-bar">
            <div class="info-card">
              <span class="label">Time</span>
              <span class="value">{{ problem.time_limit }}ms</span>
            </div>
            <div class="info-card">
              <span class="label">Memory</span>
              <span class="value">{{ problem.memory_limit }}MB</span>
            </div>
          </div>
          <div class="markdown-body nexus-markdown" v-html="problem.description" v-katex></div>
        </div>

        <!-- Tab: Explorer (Restored File Navigation) -->
        <div v-if="activeTab === 'explorer'" class="tab-content explorer-tab">
          <FileTree 
            v-if="ideFiles"
            :files="ideFiles" 
            :active-file="currentActiveFile" 
            @open-file="handleFileSelect" 
          />
        </div>

        <!-- Tab: Tasks (CodeChef+ Experience) -->
        <div v-if="activeTab === 'tasks'" class="tab-content tasks-tab">
          <div class="tasks-overview">
            <span class="progress-text">Progress: {{ completedTasks }}/{{ totalTasks }} Completed</span>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" :style="{ width: progressPercentage + '%' }"></div>
            </div>
          </div>

          <div class="task-list">
            <div v-for="(task, index) in problemTasks" :key="index" 
                 class="task-item" :class="{ completed: task.status === 'success' }">
              <div class="task-status">
                <svg v-if="task.status === 'success'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="status-icon success"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <div v-else-if="task.status === 'running'" class="status-spinner"></div>
                <div v-else class="status-dot"></div>
              </div>
              <div class="task-body">
                <span class="task-title">{{ task.title }}</span>
                <p class="task-desc">{{ task.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Resizer Handle -->
    <div class="panel-resizer" v-if="panelVisible" :class="{ active: isResizingPanel }" @mousedown.prevent="startPanelResize"></div>

    <!-- Main IDE Workspace -->
    <div class="workspace-area">
      <div class="workspace-stage" :class="{ 'solo-editor-stage': workspacePanels.editor && !workspacePanels.terminal && !workspacePanels.preview }">
        <WebContainerIDE
          ref="ide"
          :initial-files="ideFiles"
          :is-contest="isContest"
          :show-explorer="false"
          :show-editor.sync="workspacePanels.editor"
          :show-terminal.sync="workspacePanels.terminal"
          :show-preview.sync="workspacePanels.preview"
          @ready="handleIDEReady"
          @change="handleIDEChange"
          @submit="$emit('submit')"
        />
      </div>
    </div>
  </div>
</template>

<script>
import FileTree from '@oj/components/FileTree.vue'

export default {
  name: 'ProjectProblemView',
  components: {
    FileTree,
    WebContainerIDE: () => import('@oj/components/WebContainerIDE.vue')
  },
  props: {
    problem: { type: Object, required: true },
    isContest: { type: Boolean, default: false }
  },
  data() {
    return {
      activeTab: 'description',
      panelVisible: true,
      sidePanelWidth: 340,
      sidePanelMinWidth: 280,
      sidePanelMaxWidth: 520,
      workspacePanels: {
        explorer: true,
        editor: true,
        terminal: true,
        preview: true
      },
      ideFiles: {},
      currentActiveFile: null,
      problemTasks: [],
      layoutSyncTimer: null,
      resizeFrameId: null,
      isResizingPanel: false,
      panelResizeStartX: 0,
      panelResizeStartWidth: 340
    }
  },
  created() {
    this.ideFiles = this.normalizeFileTree(this.problem.template_files || {})
    this.resolveTasks()
  },
  watch: {
    'problem.judge_suite': {
      immediate: true,
      handler() {
        this.resolveTasks()
      }
    },
    'problem.template_files': {
      immediate: true,
      handler(val) {
        this.ideFiles = this.normalizeFileTree(val || {})
      }
    },
    activeTab() {
      this.syncWorkspaceLayout()
    },
    panelVisible() {
      this.syncWorkspaceLayout()
    },
    workspacePanels: {
      deep: true,
      handler() {
        this.syncWorkspaceLayout()
      }
    }
  },
  beforeDestroy() {
    if (this.layoutSyncTimer) {
      clearTimeout(this.layoutSyncTimer)
      this.layoutSyncTimer = null
    }
    if (this.resizeFrameId) {
      cancelAnimationFrame(this.resizeFrameId)
      this.resizeFrameId = null
    }
    document.removeEventListener('mousemove', this.handlePanelResize)
    document.removeEventListener('mouseup', this.stopPanelResize)
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  },
  computed: {
    activeTabTitle() {
      const titles = { description: 'Insight', tasks: 'Test Cases', explorer: 'Explorer' }
      return titles[this.activeTab]
    },
    completedTasks() {
      return this.problemTasks.filter(t => t.status === 'success').length
    },
    totalTasks() {
      return this.problemTasks.length
    },
    progressPercentage() {
      if (this.totalTasks === 0) return 0
      return (this.completedTasks / this.totalTasks) * 100
    }
  },
  methods: {
    selectSidebarTab(tab) {
      if (this.activeTab === tab && this.panelVisible) {
        this.panelVisible = false
        return
      }

      this.activeTab = tab
      this.panelVisible = true
    },
    toggleInsightPanel() {
      this.panelVisible = !this.panelVisible
    },
    toggleWorkspacePanel(key) {
      if (Object.prototype.hasOwnProperty.call(this.workspacePanels, key)) {
        this.workspacePanels[key] = !this.workspacePanels[key]
      }
    },
    startPanelResize(e) {
      if (!this.panelVisible) return
      this.isResizingPanel = true
      this.panelResizeStartX = e.clientX
      this.panelResizeStartWidth = this.sidePanelWidth
      document.addEventListener('mousemove', this.handlePanelResize)
      document.addEventListener('mouseup', this.stopPanelResize)
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'col-resize'
    },
    handlePanelResize(e) {
      if (!this.isResizingPanel) return

      const shellWidth = this.$el ? this.$el.clientWidth : window.innerWidth
      const maxAllowed = Math.max(this.sidePanelMinWidth, Math.min(this.sidePanelMaxWidth, shellWidth - 420))
      const proposedWidth = this.panelResizeStartWidth + (e.clientX - this.panelResizeStartX)
      const nextWidth = Math.min(maxAllowed, Math.max(this.sidePanelMinWidth, proposedWidth))

      if (nextWidth !== this.sidePanelWidth) {
        this.sidePanelWidth = nextWidth
        this.queueWorkspaceSync()
      }
    },
    queueWorkspaceSync() {
      if (this.resizeFrameId) return
      this.resizeFrameId = window.requestAnimationFrame(() => {
        this.resizeFrameId = null
        this.syncWorkspaceLayout()
      })
    },
    stopPanelResize() {
      if (!this.isResizingPanel) return

      this.isResizingPanel = false
      document.removeEventListener('mousemove', this.handlePanelResize)
      document.removeEventListener('mouseup', this.stopPanelResize)
      document.body.style.userSelect = ''
      document.body.style.cursor = ''

      if (this.resizeFrameId) {
        cancelAnimationFrame(this.resizeFrameId)
        this.resizeFrameId = null
      }

      this.syncWorkspaceLayout()
    },
    syncWorkspaceLayout() {
      this.$nextTick(() => {
        const runLayout = () => {
          if (this.$refs.ide && typeof this.$refs.ide.onResize === 'function') {
            this.$refs.ide.onResize()
          }
        }

        runLayout()

        if (this.layoutSyncTimer) {
          clearTimeout(this.layoutSyncTimer)
        }

        this.layoutSyncTimer = window.setTimeout(() => {
          runLayout()
        }, 320)
      })
    },
    handleIDEReady() {
      // Mark the initialization task as success once WebContainer boots
      if (this.problemTasks.length > 0 && this.problemTasks[0].title.toLowerCase().includes('initialize')) {
        this.problemTasks[0].status = 'success'
        this.$Message.success('Environment ready')
      }
    },
    resolveTasks() {
      // Check if judge_suite contains tasks.json
      const suite = this.problem.judge_suite || {}
      let tasks = []

      if (suite['tasks.json']) {
        try {
          tasks = JSON.parse(suite['tasks.json'])
        } catch (e) {
          console.error('[ProjectIDE] Failed to parse tasks.json:', e)
        }
      }

      // Fallback to defaults if no tasks defined
      if (tasks.length === 0) {
        tasks = [
          { title: 'Environment Check', description: 'Booting the virtual kernel and synchronizing VFS.', status: 'running' },
          { title: 'Source Implementation', description: 'Developing the core solution logic.', status: 'pending' },
          { title: 'Validation Suite', description: 'Executing automated test runners.', status: 'pending' },
          { title: 'Solution Export', description: 'Packaging and deploying to the Nexus Evaluator.', status: 'pending' }
        ]
      } else {
        // Ensure all tasks have a status
        tasks = tasks.map(t => ({ ...t, status: t.status || 'pending' }))
      }

      this.problemTasks = tasks
    },
    normalizeFileTree(input) {
      if (!input) return {}

      if (typeof input === 'string') {
        try {
          input = JSON.parse(input)
        } catch (err) {
          return {}
        }
      }

      if (Array.isArray(input) || typeof input !== 'object') return {}

      const sanitizeTree = (treeInput) => {
        const tree = {}

        for (const [name, node] of Object.entries(treeInput)) {
          if (!node || typeof node !== 'object') continue

          if (Object.prototype.hasOwnProperty.call(node, 'file')) {
            const fileNode = node.file
            let contents = ''

            if (fileNode && typeof fileNode === 'object' && Object.prototype.hasOwnProperty.call(fileNode, 'contents')) {
              const rawContents = fileNode.contents
              contents = rawContents === undefined || rawContents === null ? '' : String(rawContents)
            } else if (typeof fileNode === 'string') {
              contents = fileNode
            } else if (fileNode !== undefined && fileNode !== null) {
              contents = JSON.stringify(fileNode)
            }

            tree[name] = { file: { contents } }
            continue
          }

          if (Object.prototype.hasOwnProperty.call(node, 'directory')) {
            const nextDirectory = node.directory && typeof node.directory === 'object' && !Array.isArray(node.directory)
              ? node.directory
              : {}
            tree[name] = { directory: sanitizeTree(nextDirectory) }
          }
        }

        return tree
      }

      const values = Object.values(input)
      const looksLikeTree = values.length > 0 && values.every((node) => {
        return node && typeof node === 'object' && (Object.prototype.hasOwnProperty.call(node, 'file') || Object.prototype.hasOwnProperty.call(node, 'directory'))
      })

      if (looksLikeTree) return sanitizeTree(input)

      const tree = {}
      for (const [rawPath, rawContents] of Object.entries(input)) {
        if (!rawPath) continue

        const parts = String(rawPath).split('/').filter(Boolean)
        if (parts.length === 0) continue

        let current = tree
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i]
          const isLeaf = i === parts.length - 1

          if (isLeaf) {
            if (rawContents && typeof rawContents === 'object' && (rawContents.file || rawContents.directory)) {
              current[part] = rawContents
            } else {
              const contents = rawContents === undefined || rawContents === null
                ? ''
                : (typeof rawContents === 'string' ? rawContents : JSON.stringify(rawContents))
              current[part] = { file: { contents } }
            }
          } else {
            if (!current[part] || !current[part].directory) {
              current[part] = { directory: {} }
            }
            current = current[part].directory
          }
        }
      }

      return tree
    },
    handleFileSelect(path) {
      if (this.$refs.ide) {
        this.$refs.ide.selectFile(path)
        this.currentActiveFile = path
      }
    },
    handleIDEChange(files) {
      this.ideFiles = this.normalizeFileTree(files)
      this.$emit('change', this.ideFiles)
    },
    getVFSSnapshot() {
      return this.$refs.ide.getVFSSnapshot()
    }
  }
}
</script>

<style lang="less" scoped>
.project-problem-view {
  position: relative;
  width: 100%;
  height: calc(100vh - 50px);
  margin-top: 50px;
  padding: 6px;
  gap: 6px;
  background:
    radial-gradient(circle at top left, rgba(99, 102, 241, 0.18), transparent 34%),
    radial-gradient(circle at 88% 10%, rgba(244, 63, 94, 0.14), transparent 28%),
    linear-gradient(180deg, #050505 0%, #09090b 100%);
  overflow: hidden;
  display: flex;
}

/* Nexus Dock */
.nexus-dock {
  width: 56px;
  height: 100%;
  box-sizing: border-box;
  background: rgba(9, 9, 11, 0.94);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0;
  z-index: 100;
  flex-shrink: 0;
  overflow: hidden;

  .dock-item {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.68) !important;
    border: var(--nexus-border-width) solid transparent;
    background: rgba(255, 255, 255, 0.02);
    cursor: pointer;
    margin-bottom: 12px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;

    i { 
      font-size: 22px; 
      color: inherit !important; 
    }

    .dock-svg {
      stroke: currentColor;
    }

    &:hover {
      color: #ffffff !important;
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.08);
    }

    &.active {
      color: #ffffff !important;
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04);
    }

    .task-badge {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      border: var(--nexus-border-width) solid #09090b;
    }
  }

  .dock-spacer { flex: 1; }
  .settings-item { margin-bottom: 0; }
}

/* Side Panel */
.side-panel {
  width: auto;
  height: 100%;
  box-sizing: border-box;
  background: rgba(9, 9, 11, 0.94);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  z-index: 90;
  overflow: hidden;

  .panel-header {
    height: 48px;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.02);

    .panel-title {
      font-size: 11px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.55);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .panel-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .panel-count {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.28);
    }

    .pin-icon {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.35);
      cursor: pointer;
      transition: color 0.2s, transform 0.2s;
      &:hover { color: #f43f5e; transform: translateY(-1px); }
    }
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 18px;
  }
}

.panel-resizer {
  position: relative;
  z-index: 5;
  flex-shrink: 0;
  width: 8px;
  height: 100%;
  background: transparent;
  cursor: col-resize;
  margin-left: 0;
  margin-right: 0;
  touch-action: none;
  transition: background 0.2s;

  &::before {
    content: '';
    position: absolute;
    top: 10px;
    bottom: 10px;
    left: 50%;
    width: 2px;
    transform: translateX(-50%);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    transition: all 0.2s ease;
  }

  &:hover::before {
    background: rgba(99, 102, 241, 0.75);
    box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.2), 0 0 12px rgba(99, 102, 241, 0.35);
  }

    &.active::before {
      background: rgba(99, 102, 241, 0.9);
      box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.25), 0 0 14px rgba(99, 102, 241, 0.45);
    }
}

/* Content Styles */
.description-tab {
  .problem-title {
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 16px;
    color: #fafafa;
  }

  .drawer-info-bar {
    display: flex;
    gap: 16px;
    margin-bottom: 32px;
    
    .info-card {
      background: #09090b;
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
      padding: 8px 12px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;

      .label { font-size: 9px; color: #71717a; text-transform: uppercase; font-weight: 600; }
      .value { font-size: 12px; color: #e4e4e7; font-weight: 600; }
    }
  }
}

/* Tasks Tab */
.tasks-tab {
  .tasks-overview {
    margin-bottom: 32px;
    
    .progress-text {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #a1a1aa;
      margin-bottom: 8px;
    }

    .progress-bar-bg {
      height: 4px;
      background: #18181b;
      border-radius: 2px;
      overflow: hidden;
      
      .progress-bar-fill {
        height: 100%;
        background: #10b981;
        transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      }
    }
  }

  .task-list {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .task-item {
      display: flex;
      gap: 16px;
      padding: 16px;
      background: #09090b;
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      transition: all 0.2s;

      &:hover {
        border-color: #27272a;
        background: #0c0c0e;
      }

      &.completed {
        background: rgba(16, 185, 129, 0.02);
        border-color: rgba(16, 185, 129, 0.1);
        
        .task-title { color: #a1a1aa; text-decoration: line-through; }
        .task-desc { opacity: 0.5; }
      }

      .task-status {
        flex-shrink: 0;
        padding-top: 2px;
        
        .status-dot { width: 14px; height: 14px; border: var(--nexus-border-width) solid #27272a; border-radius: 50%; }
        .status-icon.success { color: #10b981; font-size: 18px; line-height: 1; }
      }

      .task-body {
        .task-title { display: block; font-size: 13px; font-weight: 600; color: #e4e4e7; margin-bottom: 4px; }
        .task-desc { font-size: 11px; color: #71717a; line-height: 1.5; }
      }
    }
  }
}

.workspace-area {
  flex: 1;
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 1;
}

.workspace-stage {
  flex: 1;
  min-height: 0;
  position: relative;
  box-sizing: border-box;
  padding: 4px;
  border-radius: 22px;
  overflow: hidden;
  background: linear-gradient(180deg, rgba(15, 15, 18, 0.96), rgba(9, 9, 11, 0.94));
  // border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42);
}

.workspace-stage.solo-editor-stage {
  padding: 0;
}

/deep/ .nexus-markdown {
  font-size: 13px;
  line-height: 1.7;
  color: #a1a1aa;
  
  h2, h3 { color: #e4e4e7; font-size: 15px; margin: 24px 0 12px; }
  p { margin-bottom: 16px; }
  ul { padding-left: 20px; margin-bottom: 16px; }
}
</style>
