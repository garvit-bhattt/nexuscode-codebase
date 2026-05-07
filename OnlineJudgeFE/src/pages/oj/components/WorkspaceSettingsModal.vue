<template>
  <transition name="settings-fade">
    <div v-if="value" class="settings-modal-overlay" @click.self="close">
      <div class="settings-modal-container">
        <!-- HUD Corners -->
        <div class="hud-corners">
          <div class="corner tl"></div>
          <div class="corner tr"></div>
          <div class="corner bl"></div>
          <div class="corner br"></div>
        </div>

        <div class="modal-header">
          <div class="header-left">
            <div class="title-row">
              <Icon type="ios-settings" class="settings-icon" />
              <span class="modal-title">Workspace Settings</span>
            </div>
          </div>
          <div class="esc-hint">ESC</div>
        </div>

        <div class="modal-search">
          <!-- <div class="search-label">TACTICAL_QUERY_INPUT</div> -->
          <div class="search-input-wrapper">
            <Icon type="ios-search" class="search-icon" />
            <input ref="searchInput" v-model="query" type="text" placeholder="Query settings or commands..."
              @keydown.down.prevent="moveDown" @keydown.up.prevent="moveUp" @keydown.enter.prevent="selectItem"
              @keydown.esc="close" />
          </div>
        </div>

        <div class="modal-content nexus-scrollbar">
          <div v-if="filteredItems.length === 0" class="no-results">
            NO_DATA_MATCHES_FOR: "{{ query }}"
          </div>

          <div v-else class="settings-list">
            <div v-for="(item, index) in filteredItems" :key="item.name" class="setting-item"
              :class="{ active: index === selectedIndex }" @mouseenter="selectedIndex = index" @click="selectItem">
              <div class="item-icon">
                <Icon :type="item.icon" />
              </div>
              <div class="item-info">
                <span class="item-name">{{ item.name }}</span>
                <span v-if="item.description" class="item-desc">{{ item.description }}</span>
              </div>
              <div v-if="item.shortcut" class="item-shortcut">{{ item.shortcut }}</div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <div class="footer-hint">
            <span class="key">U+2191/U+2193</span> TO NAVIGATE
            <span class="divider">|</span>
            <span class="key">ENTER</span> TO COMMIT
          </div>
          <div class="brand-badge">NEXOS_CORE</div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'WorkspaceSettingsModal',
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      query: '',
      selectedIndex: 0,
      items: [
        {
          name: 'Reset Workspace Layout',
          description: 'Restore panels to default 50/50 split',
          icon: 'ios-grid-view',
          action: 'reset-layout'
        },
        {
          name: 'Toggle Fullscreen',
          description: 'Expand editor to fill browser window',
          icon: 'ios-monitor',
          action: 'toggle-fullscreen',
          shortcut: 'F11'
        }
      ]
    }
  },
  computed: {
    filteredItems() {
      const q = this.query.toLowerCase()
      return this.items.filter(item =>
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
      )
    }
  },
  watch: {
    value(val) {
      if (val) {
        this.query = ''
        this.selectedIndex = 0
        this.$nextTick(() => {
          if (this.$refs.searchInput) {
            this.$refs.searchInput.focus()
          }
        })
      }
    },
    query() {
      this.selectedIndex = 0
    }
  },
  methods: {
    close() {
      this.$emit('input', false)
    },
    moveDown() {
      if (this.selectedIndex < this.filteredItems.length - 1) {
        this.selectedIndex++
      }
    },
    moveUp() {
      if (this.selectedIndex > 0) {
        this.selectedIndex--
      }
    },
    selectItem() {
      const item = this.filteredItems[this.selectedIndex]
      if (item) {
        this.$emit('on-action', item.action)
        this.close()
      }
    }
  }
}
</script>

<style lang="less" scoped>
.settings-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 10001;
  /* Above standard navbars but below critical alerts if any */
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.settings-modal-container {
  width: 100%;
  max-width: 600px;
  background: rgba(10, 10, 12, 0.95);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.8),
    inset 0 0 0 1px rgba(255, 255, 255, 0.05);
  overflow: hidden;
  animation: modalEnter 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #94a3b8;

    .settings-icon {
      font-size: 20px;
      color: #3b82f6;
    }

    .modal-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  }

  .esc-hint {
    font-size: 10px;
    font-weight: 800;
    color: #475569;
    padding: 2px 6px;
    background: rgba(255, 255, 255, 0.05);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
}

.modal-search {
  display: flex;
  align-items: center;
  padding: 20px;
  gap: 14px;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .search-icon {
    font-size: 22px;
    color: #4ade80;
  }

  input {
    flex: 1;
    background: transparent;
    border: none;
    color: white;
    font-size: 18px;
    outline: none;
    font-family: inherit;

    &::placeholder {
      color: #475569;
    }
  }
}

.modal-content {
  max-height: 380px;
  overflow-y: auto;
  padding: 10px;

  .no-results {
    padding: 40px;
    text-align: center;
    color: #64748b;
    font-style: italic;
  }
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-radius: 12px;
  cursor: pointer;
  gap: 16px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &.active {
    background: rgba(59, 130, 246, 0.15);
    transform: translateX(4px);

    .item-icon {
      background: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
      box-shadow: 0 0 15px rgba(59, 130, 246, 0.3);
    }

    .item-name {
      color: white;
    }

    .item-desc {
      color: #94a3b8;
    }
  }

  .item-icon {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 10px;
    font-size: 20px;
    color: #64748b;
    transition: all 0.2s;
  }

  .item-info {
    flex: 1;
    display: flex;
    flex-direction: column;

    .item-name {
      font-size: 15px;
      font-weight: 600;
      color: #cbd5e1;
      transition: color 0.2s;
    }

    .item-desc {
      font-size: 12px;
      color: #475569;
      transition: color 0.2s;
    }
  }

  .item-shortcut {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #475569;
    padding: 3px 8px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 6px;
  }
}

.modal-footer {
  padding: 14px 20px;
  background: rgba(255, 255, 255, 0.01);
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .footer-hint {
    font-size: 11px;
    color: #475569;

    .key {
      color: #94a3b8;
      font-weight: 700;
    }
  }

  .brand-badge {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #3b82f6;
    text-transform: uppercase;
    opacity: 0.5;
  }
}

/* Animations */
@keyframes modalEnter {
  from {
    opacity: 0;
    transform: translateY(-30px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.settings-fade-enter-active,
.settings-fade-leave-active {
  transition: opacity 0.3s ease;
}

.settings-fade-enter,
.settings-fade-leave-to {
  opacity: 0;
}
</style>
