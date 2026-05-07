<template>
  <div class="webcontainer-ide" :class="{ 'compact-workspace': !showTerminal && !showPreview }">
    <!-- Premium Unified Workspace Shell -->
    <WorkspaceLayout 
      @resize="onResize"
      :show-sidebar="showExplorer"
      :show-editor="showEditor"
      :show-terminal="showTerminal"
      :show-preview="showPreview"
    >
      
      <!-- Left Sidebar: Explorer -->
      <template #sidebar>
        <div class="panel-header-bar">
          <span class="panel-title">EXPLORER</span>
          <svg class="close-btn" @click="$emit('update:showExplorer', false)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </div>
        <UniversalExplorer 
          :tree="visibleTree" 
          :active-path="currentFile"
          @select="selectFile"
          style="flex: 1; overflow: hidden;"
        />
      </template>

      <!-- Center Pane: Tabs + Editor -->
      <template #editor>
        <div class="editor-header-bar">
          <UniversalTabs 
            :open-files="openFiles" 
            :active-path="currentFile"
            @select="selectFile"
            @close="closeFile"
          />
          <div class="header-actions">
            <button class="nexus-action-btn run-btn" @click="runPrimaryCommand">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              <span>Run</span>
            </button>
            <button class="nexus-action-btn submit-btn" @click="handleSubmit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span>Submit</span>
            </button>
            <svg class="close-btn layout-close" @click="$emit('update:showEditor', false)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </div>
        </div>

        <div class="editor-main">
          <MonacoEditor 
            ref="editor"
            v-if="currentFile"
            v-model="fileContents[currentFile]" 
            :language="getFileLang(currentFile)" 
            theme="vs-dark"
            @change="onCodeUpdate"
            @paste="onEditorPaste"
          />
          <!-- Empty State -->
          <div v-else class="empty-editor-placeholder">
            <svg class="placeholder-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            <h3>Nexus Node.js Workspace</h3>
            <p>Select a file from the explorer to begin building your Node.js app</p>
          </div>

          <!-- Professional Loader Overlay -->
          <transition name="nexus-fade">
            <div v-if="booting" class="loading-overlay">
              <div class="loader-content">
                <svg class="ivu-load-loop spinner" viewBox="25 25 50 50" width="48" height="48" style="margin-bottom: 24px;"><circle cx="50" cy="50" r="20" fill="none" stroke="url(#nexus-grad)" stroke-width="4" stroke-dasharray="90 150" stroke-linecap="round"></circle><defs><linearGradient id="nexus-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#f43f5e"/><stop offset="100%" style="stop-color:#6366f1"/></linearGradient></defs></svg>
                <div class="status-msg">{{ bootStatus }}</div>
              </div>
            </div>
          </transition>
        </div>
      </template>

      <!-- Bottom Pane: Terminal -->
      <template #bottom>
        <div class="workspace-footer">
          <div class="panel-header-bar">
            <div class="panel-title">TERMINAL</div>
            <svg class="close-btn" @click="$emit('update:showTerminal', false)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </div>
          
          <div class="footer-content">
            <div class="terminal-container">
              <div id="ide-terminal" ref="terminal"></div>
            </div>
          </div>

          <UniversalStatus 
            :booting="booting" 
            :boot-message="bootStatus"
            :test-results="testResults"
            engine-name="WebContainer VFS"
          />
        </div>
      </template>

      <!-- Right Pane: Preview -->
      <template #preview>
        <div class="panel-header-bar">
          <span class="panel-title">PREVIEW</span>
          <svg class="close-btn" @click="$emit('update:showPreview', false)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </div>
        <div class="preview-container flex-1-preview">
          <iframe v-if="serverUrl" :src="serverUrl" class="preview-iframe"></iframe>
          <div v-else class="preview-placeholder">
            <svg class="placeholder-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
            <p>Waiting for dev server<br><span style="color:rgba(255,255,255,0.4)">Port 5173 / 3000 detected automatically</span></p>
          </div>
        </div>
      </template>

    </WorkspaceLayout>
  </div>
</template>

<script>
import WorkspaceLayout from '@/pages/oj/components/workspace/WorkspaceLayout.vue'
import UniversalExplorer from '@/pages/oj/components/workspace/UniversalExplorer.vue'
import UniversalTabs from '@/pages/oj/components/workspace/UniversalTabs.vue'
import UniversalStatus from '@/pages/oj/components/workspace/UniversalStatus.vue'
import MonacoEditor from '@/pages/oj/components/MonacoEditor.vue'
import FileIcon from '@/pages/oj/components/FileIcon.vue'
import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import JSZip from 'jszip'
import 'xterm/css/xterm.css'
import api from '@/pages/oj/api'

export default {
  name: 'WebContainerIDE',
  components: { 
    WorkspaceLayout, 
    UniversalExplorer, 
    UniversalTabs, 
    UniversalStatus,
    MonacoEditor, 
    FileIcon 
  },
  props: {
    initialFiles: { type: Object, required: true },
    baseEnv: { type: String, default: 'Node.js 20' },
    isContest: { type: Boolean, default: false },
    attemptId: { type: [String, Number], default: null },
    showExplorer: { type: Boolean, default: true },
    showEditor: { type: Boolean, default: true },
    showTerminal: { type: Boolean, default: true },
    showPreview: { type: Boolean, default: false }
  },
  data() {
    return {
      webcontainerInstance: null,
      booting: true,
      bootStatus: 'Starting IDE Engine...',
      fileStructure: {},
      currentFile: null,
      openFiles: [],
      fileContents: {},
      serverUrl: '',
      activeFooterTab: 'TERMINAL',
      testResults: null,
      term: null,
      fitAddon: null,
      shellProcess: null,
      testProcess: null
    }
  },
  computed: {
    visibleTree() {
      const filterNodes = (nodes) => {
        const filtered = {}
        const hiddenList = ['__tests__', 'node_modules', '.vscode', '.git']
        for (const [name, node] of Object.entries(nodes)) {
          if (hiddenList.includes(name)) continue
          if (node.directory) {
            filtered[name] = { 
              directory: filterNodes(node.directory) 
            }
          } else {
            filtered[name] = node
          }
        }
        return filtered
      }
      return filterNodes(this.fileStructure)
    }
  },
  async mounted() {
    this.initTerminal()
    await this.boot()
    if (this.isContest) {
      window.addEventListener('blur', this.onWindowBlur)
      window.addEventListener('focus', this.onWindowFocus)
    }
  },
  methods: {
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
    initTerminal() {
      this.term = new Terminal({
        cursorBlinking: true,
        theme: {
          background: '#000000',
          foreground: '#f4f4f5',
          cursor: '#6366f1',
          selection: 'rgba(99, 102, 241, 0.3)',
          black: '#09090b',
          brightBlack: '#27272a'
        },
        fontSize: 13,
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: 0.5,
        lineHeight: 1.5
      })
      this.fitAddon = new FitAddon()
      this.term.loadAddon(this.fitAddon)
      this.term.open(this.$refs.terminal)
      this.fitAddon.fit()
    },
    async boot() {
      try {
        console.log('[OJ-IDE] Starting boot process...')
        if (!window.WebContainer) {
          console.log('[OJ-IDE] Loading WebContainer API from UNPKG...')
          const loadWC = new Function("return import('https://unpkg.com/@webcontainer/api@1.1.8/dist/index.js')")
          const module = await loadWC()
          window.WebContainer = module.WebContainer
        }

        this.bootStatus = 'Initializing Node.js Environment...'

        // Reuse existing global instance if available (WebContainer allows only ONE per origin)
        if (window._wcInstance) {
          console.log('[OJ-IDE] Reusing existing WebContainer instance')
          this.webcontainerInstance = window._wcInstance
        } else {
          try {
            this.webcontainerInstance = await window.WebContainer.boot()
            window._wcInstance = this.webcontainerInstance
          } catch (bootErr) {
            console.warn('[OJ-IDE] First boot attempt failed, retrying...', bootErr.message)
            this.bootStatus = 'Recovering from previous session...'
            try {
              await new Promise(r => setTimeout(r, 1000))
              this.webcontainerInstance = await window.WebContainer.boot()
              window._wcInstance = this.webcontainerInstance
            } catch (retryErr) {
              console.error('[OJ-IDE] Retry also failed:', retryErr.message)
              this.bootStatus = 'Boot Failed — Close other IDE tabs and refresh'
              this.booting = false
              this.$Message.error('WebContainer can only run in one tab at a time. Close other IDE tabs and refresh.')
              return
            }
          }
        }
        
        this.bootStatus = 'Synchronizing VFS...'
        let filesToMount = this.initialFiles
        
        if (typeof this.initialFiles === 'string') {
          filesToMount = await this.unzipToTree(this.initialFiles)
        }

        filesToMount = this.normalizeFileTree(filesToMount)

        await this.webcontainerInstance.mount(filesToMount)
        this.fileStructure = filesToMount
        this.flattenFiles(filesToMount)
        
        if (this.openFiles.length === 0 && Object.keys(this.fileContents).length > 0) {
          const firstFile = Object.keys(this.fileContents).find(f => f.includes('main') || f.includes('index')) || Object.keys(this.fileContents)[0]
          this.selectFile(firstFile)
        }

        this.bootStatus = 'Establishing Shell...'
        await this.startShell()

        this.booting = false
        this.$emit('ready')
        this.listenForServer()
        this.startTestWatcher()
      } catch (err) {
        console.error('[OJ-IDE] CRITICAL BOOT ERROR:', err)
        this.bootStatus = 'Boot Failed — Close other IDE tabs and refresh'
        this.booting = false
        this.$Message.error('Kernel Error: ' + err.message)
      }
    },
    async startShell() {
      this.shellProcess = await this.webcontainerInstance.spawn('jsh', {
        terminal: { cols: this.term.cols, rows: this.term.rows }
      })
      this.shellProcess.output.pipeTo(new WritableStream({
        write: (data) => this.term.write(data)
      }))
      const input = this.shellProcess.input.getWriter()
      this.term.onData((data) => input.write(data))
    },
    async runPrimaryCommand() {
      const writer = this.shellProcess.input.getWriter()
      let command = 'npm run dev'
      try {
        const hasPkg = await this.webcontainerInstance.fs.readFile('package.json', 'utf-8')
        const pkg = JSON.parse(hasPkg)
        if (!pkg.scripts || !pkg.scripts.dev) {
          if (pkg.scripts && pkg.scripts.start) command = 'npm start'
          else if (this.currentFile && this.currentFile.endsWith('.js')) command = `node ${this.currentFile}`
          else command = 'node index.js'
        }
      } catch (e) {
        if (this.currentFile && this.currentFile.endsWith('.js')) command = `node ${this.currentFile}`
        else command = 'node index.js'
      }
      writer.write(`${command}\n`)
      writer.releaseLock()
      this.$Message.info(`Executing: ${command}`)
    },
    async startTestWatcher() {
      try {
        this.testProcess = await this.webcontainerInstance.spawn('npx', ['vitest', '--watch', '--reporter', 'basic'])
        this.testProcess.output.pipeTo(new WritableStream({
          write: (data) => {
            this.parseTestOutput(data)
          }
        }))
      } catch (err) {}
    },
    parseTestOutput(data) {
      const passMatch = data.match(/(\d+) passed/)
      const failMatch = data.match(/(\d+) failed/)
      if (passMatch || failMatch) {
        if (!this.testResults) this.testResults = { passed: 0, failed: 0 }
        if (passMatch) this.testResults.passed = parseInt(passMatch[1])
        if (failMatch) this.testResults.failed = parseInt(failMatch[1])
      }
    },
    handleSubmit() {
      this.$emit('submit')
    },
    onEditorPaste(e) {
      const text = e.text || ''
      if (this.isContest && text.length > 50) {
        this.reportViolation('editor_paste', `Detected mass paste: ${text.length} characters`)
      }
    },
    listenForServer() {
      this.webcontainerInstance.on('server-ready', (port, url) => {
        this.serverUrl = url
        this.$Message.success(`Server established on port ${port}`)
      })
    },
    reportViolation(type, details) {
      if (!this.isContest || !this.attemptId) return
      api.contestProctor({
        attempt_id: this.attemptId,
        violation_type: type,
        violation_details: details,
        timestamp: new Date().toISOString()
      }).catch(console.error)
    },
    flattenFiles(nodes, path = '') {
      for (const [name, node] of Object.entries(nodes)) {
        const fullPath = path + name
        if (node.file) {
          this.$set(this.fileContents, fullPath, node.file.contents)
        } else if (node.directory) {
          this.flattenFiles(node.directory, fullPath + '/')
        }
      }
    },
    selectFile(path) {
      this.currentFile = path
      if (!this.openFiles.includes(path)) {
        this.openFiles.push(path)
      }
    },
    closeFile(path) {
      const index = this.openFiles.indexOf(path)
      if (index > -1) {
        this.openFiles.splice(index, 1)
        if (this.currentFile === path) {
          this.currentFile = this.openFiles[index] || this.openFiles[index - 1] || null
        }
      }
    },
    getFileLang(path) {
      const ext = path.split('.').pop().toLowerCase()
      const map = { 'js': 'javascript', 'vue': 'html', 'html': 'html', 'css': 'css', 'json': 'json', 'md': 'markdown' }
      return map[ext] || 'text'
    },
    onCodeUpdate(newContent) {
      if (this.webcontainerInstance && this.currentFile) {
        this.webcontainerInstance.fs.writeFile(this.currentFile, newContent)
      }
      this.$emit('change', this.fileContents)
    },
    getVFSSnapshot() {
      const zip = new JSZip()
      const hiddenSegments = new Set(['__tests__', 'node_modules', '.vscode', '.git'])

      for (const [filePath, content] of Object.entries(this.fileContents)) {
        if (!filePath) continue

        const normalizedPath = String(filePath).replace(/\\/g, '/')
        const segments = normalizedPath.split('/').filter(Boolean)
        if (segments.some((segment) => hiddenSegments.has(segment))) continue

        zip.file(normalizedPath, content == null ? '' : String(content))
      }

      return zip
    },
    async unzipToTree(base64) {
      try {
        const zip = await JSZip.loadAsync(base64, { base64: true })
        const tree = {}

        for (const entry of Object.values(zip.files)) {
          if (!entry || entry.dir) continue

          let filePath = entry.name.replace(/\\/g, '/')
          if (filePath.startsWith('./')) {
            filePath = filePath.slice(2)
          }
          filePath = filePath.replace(/^\/+/, '')

          if (!filePath || filePath === '.' || filePath.startsWith('..') || filePath.startsWith('__MACOSX/') || filePath.includes('/__MACOSX/')) continue

          const parts = filePath.split('/').filter(Boolean)
          if (parts.length === 0 || parts.includes('..')) continue

          const contents = await entry.async('string')
          let current = tree

          for (let index = 0; index < parts.length; index += 1) {
            const part = parts[index]
            const leaf = index === parts.length - 1

            if (leaf) {
              current[part] = { file: { contents } }
            } else {
              if (!current[part] || !current[part].directory) {
                current[part] = { directory: {} }
              }
              current = current[part].directory
            }
          }
        }

        return tree
      } catch (err) {
        console.warn('[OJ-IDE] Failed to restore Node.js snapshot:', err)
        return {}
      }
    },
    onResize() {
      if (this.fitAddon) this.fitAddon.fit()
      if (this.$refs.editor && typeof this.$refs.editor.layout === 'function') {
        this.$refs.editor.layout()
      }
    },
    onWindowBlur() {
      if (this.isContest) {
        this.blurTimer = setTimeout(() => {
          this.reportViolation('focus_lost', 'Lost focus for > 3s')
        }, 3000)
      }
    },
    onWindowFocus() {
      if (this.blurTimer) { clearTimeout(this.blurTimer); this.blurTimer = null }
    }
  },
  beforeDestroy() {
    // Don't teardown the global WebContainer instance — it's shared across navigations.
    if (this.shellProcess) {
      try { this.shellProcess.kill() } catch (e) {}
    }
    if (this.testProcess) {
      try { this.testProcess.kill() } catch (e) {}
    }
    if (this.term) {
      this.term.dispose()
    }
    if (this.isContest) {
      window.removeEventListener('blur', this.onWindowBlur)
      window.removeEventListener('focus', this.onWindowFocus)
    }
  }
}
</script>

<style lang="less" scoped>
.webcontainer-ide {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: #000;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: 0;
  border-radius: 20px;
  overflow: hidden;

  &.compact-workspace {
    padding: 0;
  }

  .editor-header-bar {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(15, 15, 18, 0.6);
    backdrop-filter: blur(12px) saturate(180%);
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
    padding: 0 8px;
    border-radius: 14px 14px 0 0;
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-right: 12px;

      .layout-close {
        margin-left: 4px;
        padding-left: 12px;
        border-left: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        opacity: 0.5;
        transition: opacity 0.2s;
        &:hover { opacity: 1; }
      }
    }
  }

  .panel-header-bar {
    height: 36px;
    background: rgba(15, 15, 18, 0.82);
    backdrop-filter: blur(8px);
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    flex-shrink: 0;
    border-radius: 12px 12px 0 0;

    .panel-title {
      font-size: 10px;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.35);
      letter-spacing: 1.2px;
      text-transform: uppercase;
    }
  }

  .close-btn {
    cursor: pointer;
    color: rgba(255, 255, 255, 0.3);
    transition: all 0.2s;
    &:hover { color: #f43f5e; transform: scale(1.15); }
  }

  .editor-main {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: #09090b;

    .empty-editor-placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at center, rgba(99, 102, 241, 0.03) 0%, transparent 70%);
      color: rgba(255, 255, 255, 0.15);
      
      .placeholder-icon { 
        margin-bottom: 24px;
        filter: drop-shadow(0 0 15px rgba(99, 102, 241, 0.15));
        color: #6366f1;
      }
      h3 { 
        font-size: 18px; 
        font-weight: 700; 
        color: rgba(255, 255, 255, 0.5);
        margin-bottom: 8px;
        letter-spacing: -0.02em;
      }
      p { 
        font-size: 13px; 
        color: rgba(255, 255, 255, 0.3);
        max-width: 240px;
        text-align: center;
        line-height: 1.6;
      }
    }
  }

  .loading-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #000;
    backdrop-filter: blur(20px);

    .loader-content {
      text-align: center;
      .spinner { 
        margin-bottom: 20px;
        filter: drop-shadow(0 0 10px rgba(244, 63, 94, 0.5));
      }
      .status-msg { 
        font-size: 13px; 
        font-weight: 800; 
        color: #f43f5e; 
        text-transform: uppercase; 
        letter-spacing: 2px;
        animation: nexus-flicker 2s infinite;
      }
    }
  }

  .workspace-footer {
    height: 100%;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
    
    .footer-content {
      flex: 1;
      position: relative;
      overflow: hidden;
      background: #000;

      .terminal-container {
        height: 100%;
        width: 100%;
        #ide-terminal {
          height: 100%;
          padding: 8px 12px;
          /deep/ .xterm-viewport {
            &::-webkit-scrollbar { width: 8px; }
            &::-webkit-scrollbar-track { background: transparent; }
            &::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
          }
        }
      }
    }
  }

  .flex-1-preview {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: #000;

    .preview-iframe {
      width: 100%;
      height: 100%;
      border: none;
      background: #fff;
    }

    .preview-placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.2);
      text-align: center;
      .placeholder-icon { margin-bottom: 16px; color: #a1a1aa; }
      p { font-size: 12px; line-height: 1.5; color: #71717a; }
    }
  }

  .nexus-action-btn {
    height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: var(--nexus-border-width) solid transparent;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

    &.run-btn {
      background: rgba(16, 185, 129, 0.08);
      border-color: rgba(16, 185, 129, 0.2);
      color: #10b981;
      &:hover { 
        background: #10b981; 
        color: #fff; 
        box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
        transform: translateY(-1px);
      }
    }

    &.submit-btn {
      background: rgba(244, 63, 94, 0.08);
      border-color: rgba(244, 63, 94, 0.2);
      color: #f43f5e;
      &:hover { 
        background: #f43f5e; 
        color: #fff; 
        box-shadow: 0 0 15px rgba(244, 63, 94, 0.3);
        transform: translateY(-1px);
      }
    }
  }
}

@keyframes nexus-flicker {
  0% { opacity: 0.8; }
  50% { opacity: 1; }
  100% { opacity: 0.8; }
}

/* Transitions */
.nexus-fade-enter-active, .nexus-fade-leave-active {
  transition: opacity 0.4s ease;
}
.nexus-fade-enter, .nexus-fade-leave-to {
  opacity: 0;
}
</style>
