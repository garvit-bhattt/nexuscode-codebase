<template>
  <span class="file-icon-wrapper" :style="{ color: iconColor }">
    <!-- JavaScript/React -->
    <svg v-if="ext === 'js' || ext === 'jsx'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#000" font-size="10" font-family="monospace" font-weight="bold">JS</text></svg>
    <!-- TypeScript -->
    <svg v-else-if="ext === 'ts' || ext === 'tsx'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">TS</text></svg>
    <!-- HTML -->
    <svg v-else-if="ext === 'html' || ext === 'htm'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
    <!-- CSS -->
    <svg v-else-if="ext === 'css' || ext === 'scss' || ext === 'less'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="8" font-family="monospace" font-weight="bold">CSS</text></svg>
    <!-- Python -->
    <svg v-else-if="ext === 'py'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">Py</text></svg>
    <!-- JSON / lock -->
    <svg v-else-if="ext === 'json' || ext === 'lock'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M10 13a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2"/><path d="M14 13a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2"/></svg>
    <!-- Vue -->
    <svg v-else-if="ext === 'vue'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M2 3h4l6 10.5L18 3h4L12 22z"/></svg>
    <!-- C/C++ -->
    <svg v-else-if="ext === 'c' || ext === 'cpp' || ext === 'h' || ext === 'cc' || ext === 'hpp'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="9" font-family="monospace" font-weight="bold">{{ ext === 'c' || ext === 'h' ? 'C' : 'C+' }}</text></svg>
    <!-- Java -->
    <svg v-else-if="ext === 'java'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="8" font-family="monospace" font-weight="bold">JV</text></svg>
    <!-- Go -->
    <svg v-else-if="ext === 'go'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">Go</text></svg>
    <!-- Rust -->
    <svg v-else-if="ext === 'rs'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">Rs</text></svg>
    <!-- Markdown -->
    <svg v-else-if="ext === 'md'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
    <!-- Shell -->
    <svg v-else-if="ext === 'sh' || ext === 'bash' || ext === 'zsh'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
    <!-- YAML -->
    <svg v-else-if="ext === 'yml' || ext === 'yaml'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="7" font-family="monospace" font-weight="bold">YML</text></svg>
    <!-- SQL -->
    <svg v-else-if="ext === 'sql'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
    <!-- XML -->
    <svg v-else-if="ext === 'xml' || ext === 'svg'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
    <!-- PHP -->
    <svg v-else-if="ext === 'php'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="7" font-family="monospace" font-weight="bold">PHP</text></svg>
    <!-- Ruby -->
    <svg v-else-if="ext === 'rb'" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="1" y="1" width="22" height="22" rx="2"/><text x="12" y="16" text-anchor="middle" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">Rb</text></svg>
    <!-- Default file icon -->
    <svg v-else xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
  </span>
</template>

<script>
export default {
  name: 'FileIcon',
  props: {
    filename: { type: String, required: true }
  },
  computed: {
    ext() {
      const parts = this.filename.split('.')
      return parts.length > 1 ? parts.pop().toLowerCase() : ''
    },
    iconColor() {
      const colors = {
        'js': '#f7df1e', 'jsx': '#61dafb', 'ts': '#3178c6', 'tsx': '#3178c6',
        'json': '#94a3b8', 'vue': '#42b883', 'py': '#3776ab', 'md': '#42a5f5',
        'html': '#e34f26', 'htm': '#e34f26', 'css': '#1572b6', 'scss': '#ce679a',
        'less': '#1d365d', 'lock': '#94a3b8',
        'c': '#a8b9cc', 'cpp': '#00599c', 'cc': '#00599c', 'h': '#a8b9cc', 'hpp': '#00599c',
        'java': '#f89820', 'go': '#00add8', 'rs': '#dea584', 'php': '#777bb4',
        'rb': '#cc342d', 'sh': '#4ead28', 'bash': '#4ead28', 'zsh': '#4ead28',
        'yml': '#cb171e', 'yaml': '#cb171e',
        'sql': '#336791', 'xml': '#ff6600', 'svg': '#ff6600'
      }
      return colors[this.ext] || '#94a3b8'
    }
  }
}
</script>

<style scoped>
.file-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}
</style>
