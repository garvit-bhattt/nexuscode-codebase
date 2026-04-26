<template>
  <div class="universal-tabs nexus-scrollbar">
    <div 
      v-for="file in openFiles" 
      :key="file" 
      class="tab-item" 
      :class="{ active: activePath === file }"
      @click="$emit('select', file)"
    >
      <div class="tab-content">
        <FileIcon :filename="getFileName(file)" class="file-icon" />
        <span class="file-name">{{ getFileName(file) }}</span>
        <div 
          v-if="openFiles.length > 1"
          class="close-btn" 
          @click.stop="$emit('close', file)" 
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </div>
      </div>
      <div class="active-indicator"></div>
    </div>
  </div>
</template>

<script>
import FileIcon from '../FileIcon.vue'

export default {
  name: 'UniversalTabs',
  components: { FileIcon },
  props: {
    openFiles: { type: Array, required: true },
    activePath: { type: String, default: '' }
  },
  methods: {
    getFileName(path) {
      return path.split('/').pop()
    }
  }
}
</script>

<style scoped lang="less">
.universal-tabs {
  height: 44px;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  padding: 0 6px 0 6px;
  background: transparent;
  overflow-x: auto;
  user-select: none;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  
  .tab-item {
    position: relative;
    padding: 0 14px;
    height: 38px;
    display: flex;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    min-width: 100px;
    max-width: 180px;
    background: rgba(255, 255, 255, 0.02);
    border-radius: 12px 12px 0 0;
    margin-top: 6px;
    overflow: hidden;
    
    .tab-content {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      min-width: 0;

      .file-icon { 
        font-size: 16px; 
        opacity: 0.5; 
        transition: opacity 0.2s;
      }
      .file-name { 
        font-size: 11px; 
        font-weight: 600;
        color: rgba(255, 255, 255, 0.4); 
        white-space: nowrap; 
        overflow: hidden; 
        text-overflow: ellipsis; 
        transition: color 0.2s;
      }
      .close-btn { 
        width: 18px;
        height: 18px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0; 
        margin-left: 4px;
        color: rgba(255, 255, 255, 0.4);
        transition: all 0.2s;
        &:hover { background: rgba(244, 63, 94, 0.15); color: #f43f5e; }
      }
    }

    &:hover {
      background: rgba(255, 255, 255, 0.04);
      .tab-content .file-name { color: rgba(255, 255, 255, 0.8); }
      .tab-content .file-icon { opacity: 0.8; }
      .tab-content .close-btn { opacity: 1; }
    }

    &.active {
      background: rgba(99, 102, 241, 0.08);
      height: 40px;
      margin-top: 4px;
      .tab-content .file-name { color: #fff; }
      .tab-content .file-icon { opacity: 1; }
      .tab-content .close-btn { opacity: 1; }
      
      .active-indicator {
        position: absolute;
        bottom: 0px;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, #6366f1, #06b6d4);
        box-shadow: 0 0 12px rgba(99, 102, 241, 0.8);
        border-radius: 999px 999px 0 0;
      }
    }
  }
}
</style>
