<template>
  <div class="file-tree">
    <div v-for="(node, name) in files" :key="name" class="tree-node" :class="{ 'is-hidden': isNodeHidden(name) }">
      <div 
        class="node-label" 
        :class="{ active: activeFile === currentPath + name, 'is-dir': !!node.directory }"
        @click="handleNodeClick(name, node)"
      >
        <span class="visibility-toggle" v-if="adminMode && !node.directory" @click.stop="toggleVisibility(currentPath + name)">
          <svg v-if="!isNodeHidden(name)" viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          <svg v-else viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none" class="eye-off"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
        </span>
        <span class="file-icon">
          <svg v-if="node.directory" viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
            <path v-if="!expanded[name]" d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            <path v-else d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2zM3 11h18"/>
          </svg>
          <FileIcon v-else :filename="name" />
        </span>
        <span class="node-name">{{ name }}</span>

        <div class="node-actions" v-if="adminMode">
          <button v-if="node.directory" class="action-icon" @click.stop="$emit('new-file', currentPath + name + '/')" title="New File">
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          </button>
          <button class="action-icon delete" @click.stop="$emit('delete', currentPath + name)" title="Delete">
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      </div>
      <div v-if="node.directory && expanded[name]" class="node-children">
        <FileTree 
          :files="node.directory" 
          :active-file="activeFile" 
          :current-path="currentPath + name + '/'"
          :admin-mode="adminMode"
          :hidden-files="hiddenFiles"
          @open-file="(path) => $emit('open-file', path)"
          @toggle-visibility="(path) => $emit('toggle-visibility', path)"
          @new-file="(path) => $emit('new-file', path)"
          @delete="(path) => $emit('delete', path)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import FileIcon from './FileIcon.vue'

export default {
  name: 'FileTree',
  components: { FileIcon },
  props: {
    files: {
      type: Object,
      required: true
    },
    activeFile: {
      type: String,
      default: ''
    },
    currentPath: {
      type: String,
      default: ''
    },
    adminMode: {
      type: Boolean,
      default: false
    },
    hiddenFiles: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      expanded: {}
    }
  },
  methods: {
    handleNodeClick(name, node) {
      if (node.directory) {
        this.$set(this.expanded, name, !this.expanded[name])
      } else {
        this.$emit('open-file', this.currentPath + name)
      }
    },
    isNodeHidden(name) {
      return this.hiddenFiles.includes(this.currentPath + name)
    },
    toggleVisibility(path) {
      this.$emit('toggle-visibility', path)
    }
  }
}
</script>

<style scoped>
.file-tree {
  user-select: none;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #94a3b8;
}

.tree-node {
  margin-left: 12px;
}

.node-label {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  gap: 8px;
  position: relative;
}

.node-label:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  
  .node-actions { display: flex; }
}

.node-label.active {
  background: rgba(244, 63, 94, 0.1);
  color: #f43f5e;
}

.node-label.is-dir {
  font-weight: 500;
}

.file-icon {
  display: flex;
  align-items: center;
  opacity: 0.7;
}

.node-children {
  border-left: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  margin-left: 8px;
}

.visibility-toggle {
  opacity: 0.4;
  display: flex;
  align-items: center;
  &:hover { opacity: 1; color: #f43f5e; }
  .eye-off { color: #71717a; }
}

.node-name {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.node-actions {
  display: none;
  align-items: center;
  gap: 4px;
  
  .action-icon {
    background: transparent;
    border: none;
    color: #71717a;
    cursor: pointer;
    padding: 2px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover { background: rgba(255,255,255,0.1); color: #ffffff; }
    &.delete:hover { background: rgba(244, 63, 94, 0.1); color: #f43f5e; }
  }
}

.tree-node.is-hidden {
  .node-name { opacity: 0.5; font-style: italic; }
  .file-icon { opacity: 0.4; filter: grayscale(100%); }
}
</style>
