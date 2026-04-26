<template>
  <div class="explorer-item" :style="{ paddingLeft: (depth * 12 + 12) + 'px' }">
    <!-- Folder Toggle -->
    <div 
      v-if="isDir" 
      class="item-row directory" 
      @click="isOpen = !isOpen"
      :class="{ open: isOpen }"
    >
      <div class="arrow-wrapper">
        <svg v-if="!isOpen" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </div>
      
      <div class="icon-wrapper folder">
        <svg v-if="!isOpen" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="2" y1="10" x2="22" y2="10"></line></svg>
      </div>
      
      <span class="label">{{ name }}</span>
      
      <div v-if="isAdmin" class="row-actions">
        <div class="action-btn delete" @click.stop="$emit('delete', path)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </div>
      </div>
    </div>

    <!-- File Item -->
    <div 
      v-else 
      class="item-row file" 
      :class="{ active: activePath === path }"
      @click="$emit('select', path)"
    >
      <div class="arrow-wrapper dummy"></div>
      <div class="icon-wrapper">
        <FileIcon :filename="name" />
      </div>
      <span class="label">{{ name }}</span>
      
      <div v-if="isAdmin" class="row-actions">
        <div class="action-btn delete" @click.stop="$emit('delete', path)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </div>
      </div>
    </div>

    <!-- Recursive Children with Transition -->
    <transition name="nexus-expand">
      <div v-if="isDir && isOpen" class="children-block">
        <div v-for="(childNode, childName) in node.directory" :key="childName">
          <explorer-item 
            :name="childName" 
            :node="childNode" 
            :path="path + '/' + childName" 
            :depth="depth + 1"
            :active-path="activePath"
            :is-admin="isAdmin"
            @select="$emit('select', $event)"
            @delete="$emit('delete', $event)"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import FileIcon from '../FileIcon.vue'

export default {
  name: 'ExplorerItem',
  components: { FileIcon },
  props: {
    name: { type: String, required: true },
    node: { type: Object, required: true },
    path: { type: String, required: true },
    depth: { type: Number, default: 0 },
    activePath: { type: String, default: '' },
    isDirProp: { type: Boolean, default: false }, // Fallback detection
    isAdmin: { type: Boolean, default: false }
  },
  data() {
    return {
      isOpen: this.depth === 0 // Root folders open by default
    }
  },
  computed: {
    isDir() {
      return !!this.node.directory
    }
  }
}
</script>

<style scoped lang="less">
.explorer-item {
  user-select: none;
  
  .item-row {
    height: 30px;
    display: flex;
    align-items: center;
    gap: 0;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 13px;
    border-radius: 4px;
    margin: 1px 8px;
    color: rgba(255, 255, 255, 0.45);
    padding-right: 8px;

    .arrow-wrapper {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.4;
      &.dummy { width: 20px; }
    }

    .icon-wrapper {
      width: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 4px;
      &.folder { color: #facc15; }
    }

    .label {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
      letter-spacing: -0.01em;
    }

    &:hover {
      background: rgba(255, 255, 255, 0.04);
      color: rgba(255, 255, 255, 0.9);
      .arrow-wrapper { opacity: 0.8; }
    }

    &.active {
      background: rgba(99, 102, 241, 0.12);
      color: #818cf8;
      font-weight: 600;
      .arrow-wrapper { opacity: 1; }
      &::before {
        content: '';
        position: absolute;
        left: 0;
        width: 2px;
        height: 16px;
        background: #6366f1;
        border-radius: 0 2px 2px 0;
      }
    }

    .row-actions {
      display: flex;
      gap: 4px;
      opacity: 0;
      transition: opacity 0.2s;
      
      .action-btn {
        width: 20px;
        height: 20px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.4);
        &:hover { background: rgba(244, 63, 94, 0.2); color: #fb7185; }
      }
    }

    &:hover .row-actions {
      opacity: 1;
    }
  }

  .nexus-expand-enter-active, .nexus-expand-leave-active {
    transition: all 0.3s ease;
    overflow: hidden;
    max-height: 1000px;
  }
  .nexus-expand-enter, .nexus-expand-leave-to {
    max-height: 0;
    opacity: 0;
  }
}
</style>
