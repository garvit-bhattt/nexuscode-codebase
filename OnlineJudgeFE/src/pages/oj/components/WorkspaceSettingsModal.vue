<template>
  <transition name="settings-fade">
    <div v-if="value" class="settings-modal-overlay" @click.self="close">
      <div class="settings-modal-container">
        <!-- HUD Corners -->
        <div class="hud-corners">
          <div class="corner tl"></div><div class="corner tr"></div>
          <div class="corner bl"></div><div class="corner br"></div>
        </div>

        <div class="modal-header">
          <div class="header-left">
            <span class="technical-label">WORKSPACE_EXPANSION_v4.2</span>
            <div class="title-row">
              <Icon type="ios-settings" class="settings-icon" />
              <span class="modal-title">Workspace Settings</span>
            </div>
          </div>
          <div class="esc-hint">ESC</div>
        </div>

        <div class="modal-search">
          <div class="search-label">TACTICAL_QUERY_INPUT</div>
          <div class="search-input-wrapper">
            <Icon type="ios-search" class="search-icon" />
            <input
              ref="searchInput"
              v-model="query"
              type="text"
              placeholder="Query settings or commands..."
              @keydown.down.prevent="moveDown"
              @keydown.up.prevent="moveUp"
              @keydown.enter.prevent="selectItem"
              @keydown.esc="close"
            />
          </div>
        </div>

        <div class="modal-content nexus-scrollbar">
          <div v-if="filteredItems.length === 0" class="no-results">
            NO_DATA_MATCHES_FOR: "{{ query }}"
          </div>

          <div v-else class="settings-list">
            <div
              v-for="(item, index) in filteredItems"
              :key="item.name"
              class="setting-item"
              :class="{ active: index === selectedIndex }"
              @mouseenter="selectedIndex = index"
              @click="selectItem"
            >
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
@import '../../../styles/theme.less';
@neon-blue: var(--nexus-primary);

.settings-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  z-index: 10001;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.settings-modal-container {
  width: 100%;
  max-width: 600px;
  background: rgba(13, 17, 23, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 4px; /* Sharper for HUD */
  box-shadow: 
    0 24px 64px rgba(0, 0, 0, 0.8),
    inset 0 0 0 1px rgba(255, 255, 255, 0.02);
  overflow: hidden;
  position: relative;
  animation: modalEnter 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  .hud-corners {
    pointer-events: none;
    .corner {
      position: absolute;
      width: 12px;
      height: 12px;
      border: 2px solid rgba(0, 242, 255, 0.4);
      z-index: 10;
      
      &.tl { top: 0; left: 0; border-right: none; border-bottom: none; }
      &.tr { top: 0; right: 0; border-left: none; border-bottom: none; }
      &.bl { bottom: 0; left: 0; border-right: none; border-top: none; }
      &.br { bottom: 0; right: 0; border-left: none; border-top: none; }
    }
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.015);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  .header-left {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .technical-label {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8px;
      color: rgba(0, 242, 255, 0.5);
      letter-spacing: 0.3em;
      text-transform: uppercase;
    }

    .title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .settings-icon {
        font-size: 20px;
        color: rgba(0, 242, 255, 0.8);
        filter: drop-shadow(0 0 8px rgba(0, 242, 255, 0.4));
      }

      .modal-title {
        font-family: 'Playfair Display', serif;
        font-size: 18px;
        font-weight: 800;
        color: #fff;
        letter-spacing: 0.02em;
      }
    }
  }

  .esc-hint {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9px;
    font-weight: 800;
    color: rgba(255, 255, 255, 0.4);
    padding: 3px 8px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 2px;
  }
}

.modal-search {
  padding: 24px;
  background: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  .search-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8px;
    color: rgba(255, 255, 255, 0.25);
    letter-spacing: 0.2em;
    margin-bottom: 12px;
  }

  .search-input-wrapper {
    display: flex;
    align-items: center;
    gap: 16px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.05);
    padding: 12px 20px;
    border-radius: 4px;
    transition: all 0.3s ease;

    &:focus-within {
      border-color: rgba(0, 242, 255, 0.3);
      box-shadow: 0 0 20px rgba(0, 242, 255, 0.1);
      background: rgba(0, 0, 0, 0.5);
    }

    .search-icon {
      font-size: 20px;
      color: rgba(0, 242, 255, 0.6);
    }

    input {
      flex: 1;
      background: transparent;
      border: none;
      color: #fff;
      font-size: 16px;
      outline: none;
      font-family: 'Inter', sans-serif;

      &::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }
    }
  }
}

.modal-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 12px;

  .no-results {
    padding: 60px 40px;
    text-align: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: rgba(255, 255, 255, 0.3);
    letter-spacing: 0.1em;
  }
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-radius: 4px;
  cursor: pointer;
  gap: 18px;
  border: 1px solid transparent;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &.active {
    background: rgba(0, 242, 255, 0.05);
    border-color: rgba(0, 242, 255, 0.1);
    transform: translateX(4px);

    .item-icon {
      background: rgba(0, 242, 255, 0.15);
      color: rgba(0, 242, 255, 1);
      box-shadow: 0 0 15px rgba(0, 242, 255, 0.2);
    }

    .item-name { color: #fff; }
    .item-desc { color: rgba(255, 255, 255, 0.5); }
  }

  .item-icon {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 4px;
    font-size: 22px;
    color: rgba(255, 255, 255, 0.4);
    transition: all 0.2s;
  }

  .item-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .item-name {
      font-size: 15px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.85);
      transition: color 0.2s;
    }

    .item-desc {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.3);
      transition: color 0.2s;
    }
  }

  .item-shortcut {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 700;
    color: rgba(0, 242, 255, 0.6);
    padding: 3px 10px;
    background: rgba(0, 242, 255, 0.05);
    border: 1px solid rgba(0, 242, 255, 0.1);
    border-radius: 2px;
  }
}

.modal-footer {
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.01);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .footer-hint {
    font-family: 'JetBrains Mono', monospace;
    font-size: 9px;
    color: rgba(255, 255, 255, 0.25);
    letter-spacing: 0.1em;
    
    .key { color: rgba(0, 242, 255, 0.6); font-weight: 800; }
    .divider { margin: 0 10px; opacity: 0.3; }
  }

  .brand-badge {
    font-family: 'Orbitron', sans-serif;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 3px;
    color: rgba(0, 242, 255, 0.4);
    text-transform: uppercase;
  }
}

/* Animations */
@keyframes modalEnter {
  from { opacity: 0; transform: translateY(-20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.settings-fade-enter-active, .settings-fade-leave-active {
  transition: opacity 0.2s ease;
}
.settings-fade-enter, .settings-fade-leave-to {
  opacity: 0;
}
</style>
