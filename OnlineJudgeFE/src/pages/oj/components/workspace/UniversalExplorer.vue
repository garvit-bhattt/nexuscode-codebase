<template>
  <div class="universal-explorer">
    <div class="explorer-header">
      <div class="header-left">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
        <span>FILES</span>
      </div>
      <div class="header-actions">
        <!-- Explorer Actions -->
        <div class="action-btn" title="New File" @click="$emit('new-file')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
        </div>
        <div class="action-btn" title="New Folder" @click="$emit('new-folder')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>
        </div>
        <div class="action-btn" title="Refresh" @click="$emit('refresh')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
        </div>
      </div>
    </div>
    
    <div class="tree-container nexus-scrollbar">
      <div v-for="(node, name) in tree" :key="name">
        <explorer-item 
          :name="name" 
          :node="node" 
          :path="name" 
          :depth="0"
          :active-path="activePath"
          :is-admin="isAdmin"
          @select="$emit('select', $event)"
          @delete="$emit('delete', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import ExplorerItem from './ExplorerItem.vue'

export default {
  name: 'UniversalExplorer',
  components: { ExplorerItem },
  props: {
    tree: { type: Object, required: true },
    activePath: { type: String, default: '' },
    isAdmin: { type: Boolean, default: false }
  }
}
</script>

<style scoped lang="less">
.universal-explorer {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: transparent;
  overflow: hidden;
  
  .explorer-header {
    height: 36px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(15, 15, 18, 0.4);
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.04);
    border-radius: 16px 16px 0 0;
    font-size: 10px;
    font-weight: 800;
    color: rgba(255, 255, 255, 0.3);
    letter-spacing: 1.5px;

    .header-left {
      display: flex;
      align-items: center;
      gap: 10px;
      svg { color: rgba(255, 255, 255, 0.2); }
    }

    .header-actions {
      display: flex;
      gap: 4px;
      .action-btn { 
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        color: rgba(255, 255, 255, 0.3);
        cursor: pointer; 
        transition: all 0.2s;
        &:hover { background: rgba(255, 255, 255, 0.05); color: #fff; }
      }
    }
  }

  .tree-container {
    flex: 1;
    overflow-y: auto;
    padding: 12px 0 14px;
    
    // Custom scrollbar
    &::-webkit-scrollbar { width: 4px; }
    &::-webkit-scrollbar-track { background: transparent; }
    &::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
    &:hover::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); }
  }
}
</style>
