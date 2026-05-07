<template>
  <div class="workspace-shell" :style="shellStyle">
    <!-- Left Sidebar (Explorer) -->
    <transition name="nexus-slide-left">
      <div v-show="showSidebar" class="sidebar-pane" :style="{ width: sidebarWidth + 'px' }">
        <div class="panel-container">
          <slot name="sidebar"></slot>
        </div>
        <!-- Resizer Handle -->
        <div class="resizer horizontal" :class="{ active: currentResizer === 'sidebar' }" @mousedown="startResize('sidebar')">
          <div class="glow-wire"></div>
        </div>
      </div>
    </transition>

    <!-- Main Content (Editor + Bottom Panel) -->
    <div v-show="showEditor || showTerminal" class="main-content">
      <!-- Top Pane (Editor) -->
      <transition name="nexus-fade">
        <div v-show="showEditor" class="editor-pane" :style="{ height: showTerminal ? editorHeight + '%' : '100%' }">
          <div class="panel-container">
            <slot name="editor"></slot>
          </div>
          <!-- Resizer Handle -->
          <div v-show="showTerminal" class="resizer vertical" :class="{ active: currentResizer === 'editor' }" @mousedown="startResize('editor')">
            <div class="glow-wire"></div>
          </div>
        </div>
      </transition>

      <!-- Bottom Pane (Terminal) -->
      <transition name="nexus-slide-up">
        <div v-show="showTerminal" class="bottom-pane" :style="{ height: showEditor ? (100 - editorHeight) + '%' : '100%' }">
          <div class="panel-container">
            <slot name="bottom"></slot>
          </div>
        </div>
      </transition>
    </div>

    <!-- Right Sidebar (Preview) -->
    <transition name="nexus-slide-right">
      <div v-show="showPreview" class="preview-pane" :style="{ width: previewWidth + 'px' }">
        <!-- Resizer Handle -->
        <div class="resizer horizontal-left" :class="{ active: currentResizer === 'preview' }" @mousedown="startResize('preview')">
          <div class="glow-wire"></div>
        </div>
        <div class="panel-container">
          <slot name="preview"></slot>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  name: 'WorkspaceLayout',
  props: {
    initialSidebarWidth: { type: Number, default: 260 },
    initialEditorHeight: { type: Number, default: 70 },
    initialPreviewWidth: { type: Number, default: 400 },
    showSidebar: { type: Boolean, default: true },
    showEditor: { type: Boolean, default: true },
    showTerminal: { type: Boolean, default: true },
    showPreview: { type: Boolean, default: true }
  },
  data() {
    return {
      sidebarWidth: this.initialSidebarWidth,
      editorHeight: this.initialEditorHeight,
      previewWidth: this.initialPreviewWidth,
      isResizing: false,
      currentResizer: null
    }
  },
  computed: {
    shellStyle() {
      let cursor = 'default'
      if (this.isResizing) {
        cursor = (this.currentResizer === 'sidebar' || this.currentResizer === 'preview') ? 'col-resize' : 'row-resize'
      }
      return { cursor }
    }
  },
  methods: {
    startResize(type) {
      this.isResizing = true
      this.currentResizer = type
      document.addEventListener('mousemove', this.handleMouseMove)
      document.addEventListener('mouseup', this.stopResize)
      document.body.style.userSelect = 'none'
    },
    handleMouseMove(e) {
      if (!this.isResizing) return

      if (this.currentResizer === 'sidebar') {
        const newWidth = e.clientX
        if (newWidth > 150 && newWidth < 600) {
          this.sidebarWidth = newWidth
        }
      } else if (this.currentResizer === 'preview') {
        const shellRect = this.$el.getBoundingClientRect()
        const newWidth = shellRect.right - e.clientX
        if (newWidth > 200 && newWidth < 1000) {
          this.previewWidth = newWidth
        }
      } else if (this.currentResizer === 'editor') {
        const shellRect = this.$el.getBoundingClientRect()
        // Calculate relative Y within the main-content area specifically
        const mainContent = this.$el.querySelector('.main-content').getBoundingClientRect()
        const relativeY = e.clientY - mainContent.top
        const newHeightPercent = (relativeY / mainContent.height) * 100
        if (newHeightPercent > 10 && newHeightPercent < 90) {
          this.editorHeight = newHeightPercent
        }
      }
    },
    stopResize() {
      this.isResizing = false
      this.currentResizer = null
      document.removeEventListener('mousemove', this.handleMouseMove)
      document.removeEventListener('mouseup', this.stopResize)
      document.body.style.userSelect = ''
      this.$emit('resize')
    }
  }
}
</script>

<style scoped lang="less">
.workspace-shell {
  display: flex;
  height: 100%;
  width: 100%;
  padding: 4px;
  gap: 4px;
  background:
    radial-gradient(circle at top left, rgba(99, 102, 241, 0.12), transparent 36%),
    radial-gradient(circle at bottom right, rgba(244, 63, 94, 0.1), transparent 30%),
    linear-gradient(180deg, #050505 0%, #09090b 100%);
  overflow: hidden;
  position: relative;
  box-sizing: border-box;

  .panel-container {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-sizing: border-box;
    background: linear-gradient(180deg, rgba(15, 15, 18, 0.98), rgba(9, 9, 11, 0.98));
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
    border-radius: 20px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    background-clip: padding-box;
  }

  .sidebar-pane {
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex-shrink: 0;
    box-sizing: border-box;
    border-radius: 20px;
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    background: transparent;
    border-radius: 20px;
  }

  .editor-pane {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 0;
    box-sizing: border-box;
    border-radius: 20px;
    overflow: hidden;
  }

  .bottom-pane {
    display: flex;
    flex-direction: column;
    min-height: 0;
    box-sizing: border-box;
    border-radius: 20px;
    background: transparent;
    overflow: hidden;
  }

  .preview-pane {
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex-shrink: 0;
    box-sizing: border-box;
    border-radius: 20px;
    background: transparent;
    overflow: hidden;
  }

  .resizer {
    position: absolute;
    z-index: 100;
    background: transparent;

    .glow-wire {
      position: absolute;
      background: transparent;
      transition: all 0.3s;
    }

    &.horizontal {
      top: 12px;
      right: -3px;
      bottom: 12px;
      width: 6px;
      cursor: col-resize;
      .glow-wire { right: 2px; top: 0; bottom: 0; width: 1px; }
      &:hover .glow-wire, &.active .glow-wire {
        background: linear-gradient(to bottom, #06b6d4, #6366f1);
        box-shadow: 0 0 10px rgba(99, 102, 241, 0.8);
        width: 2px;
      }
    }

    &.horizontal-left {
      top: 12px;
      left: -3px;
      bottom: 12px;
      width: 6px;
      cursor: col-resize;
      .glow-wire { left: 2px; top: 0; bottom: 0; width: 1px; }
      &:hover .glow-wire, &.active .glow-wire {
        background: linear-gradient(to bottom, #06b6d4, #6366f1);
        box-shadow: 0 0 10px rgba(99, 102, 241, 0.8);
        width: 2px;
      }
    }

    &.vertical {
      left: 12px;
      right: 12px;
      bottom: -3px;
      height: 6px;
      cursor: row-resize;
      .glow-wire { bottom: 2px; left: 0; right: 0; height: 1px; }
      &:hover .glow-wire, &.active .glow-wire {
        background: linear-gradient(to right, #06b6d4, #6366f1);
        box-shadow: 0 0 10px rgba(99, 102, 241, 0.8);
        height: 2px;
      }
    }
  }

  .nexus-slide-left-enter-active, .nexus-slide-left-leave-active,
  .nexus-slide-right-enter-active, .nexus-slide-right-leave-active,
  .nexus-slide-up-enter-active, .nexus-slide-up-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .nexus-slide-left-enter, .nexus-slide-left-leave-to {
    width: 0 !important;
    opacity: 0;
    transform: translateX(-16px);
  }

  .nexus-slide-right-enter, .nexus-slide-right-leave-to {
    width: 0 !important;
    opacity: 0;
    transform: translateX(16px);
  }

  .nexus-slide-up-enter, .nexus-slide-up-leave-to {
    height: 0 !important;
    opacity: 0;
  }

  .nexus-fade-enter-active, .nexus-fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .nexus-fade-enter, .nexus-fade-leave-to {
    opacity: 0;
  }
}
</style>
