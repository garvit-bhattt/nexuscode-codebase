<template>
  <transition name="palette-fade">
    <div v-if="visible" class="command-palette-overlay" @click.self="close">
      <div class="command-palette-container">
        <div class="palette-header">
          <Icon type="ios-search" class="search-icon" />
          <input
            ref="searchInput"
            v-model="query"
            type="text"
            placeholder="Search problems, themes, or commands..."
            @keydown.down.prevent="moveDown"
            @keydown.up.prevent="moveUp"
            @keydown.enter.prevent="selectItem"
            @keydown.esc="close"
          />
          <div class="esc-hint">ESC</div>
        </div>
        
        <div class="palette-content nexus-scrollbar">
          <div v-if="filteredItems.length === 0" class="no-results">
            No results found for "{{ query }}"
          </div>
          
          <div v-else class="results-list">
            <div
              v-for="(item, index) in filteredItems"
              :key="item.id || item.name"
              class="result-item"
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
        
        <div class="palette-footer">
          <div class="footer-hint">
            <span class="key">↑↓</span> to navigate
            <span class="key">ENTER</span> to select
          </div>
          <div class="brand-badge">NexusCode v4.0</div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import api from '@oj/api'

export default {
  name: 'CommandPalette',
  data () {
    return {
      visible: false,
      query: '',
      items: [],
      selectedIndex: 0,
      problems: []
    }
  },
  computed: {
    filteredItems () {
      if (!this.query) return this.items.slice(0, 8)
      const q = this.query.toLowerCase()
      return this.items.filter(item => 
        item.name.toLowerCase().includes(q) || 
        (item.description && item.description.toLowerCase().includes(q))
      ).slice(0, 15)
    }
  },
  watch: {
    visible (val) {
      if (val) {
        this.query = ''
        this.selectedIndex = 0
        this.$nextTick(() => {
          this.$refs.searchInput.focus()
        })
        this.fetchProblems()
      }
    },
    query () {
      this.selectedIndex = 0
    }
  },
  created () {
    this.buildStaticItems()
    window.addEventListener('keydown', this.handleGlobalKeydown)
  },
  destroyed () {
    window.removeEventListener('keydown', this.handleGlobalKeydown)
  },
  methods: {
    handleGlobalKeydown (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        this.visible = !this.visible
      }
    },
    close () {
      this.visible = false
    },
    moveDown () {
      if (this.selectedIndex < this.filteredItems.length - 1) {
        this.selectedIndex++
      }
    },
    moveUp () {
      if (this.selectedIndex > 0) {
        this.selectedIndex--
      }
    },
    async fetchProblems () {
      try {
        const res = await api.getProblemList(0, 100)
        this.problems = res.data.data.results.map(p => ({
          id: p._id,
          name: p.title,
          description: `Problem ${p._id} • ${p.difficulty}`,
          icon: 'ios-code-working',
          action: () => this.$router.push({ name: 'problem-details', params: { problemID: p._id } })
        }))
        this.buildStaticItems()
      } catch (e) {}
    },
    buildStaticItems () {
      const themes = [
        { name: 'Onyx Stealth', description: 'Deep noir, high contrast (Default)', icon: 'ios-moon', action: () => this.changeTheme('onyx-stealth') },
        { name: 'Solar Forge', description: 'Classic professional palette', icon: 'ios-sunny', action: () => this.changeTheme('solar-forge') }
      ]
      
      const actions = [
        { name: 'Go to Problems', description: 'Browse all challenges', icon: 'ios-list', action: () => this.$router.push({ name: 'problem-list' }) },
        { name: 'My Submissions', description: 'View your history', icon: 'ios-paper', action: () => this.$router.push({ name: 'submission-list' }) }
      ]
      
      this.items = [...actions, ...themes, ...this.problems]
    },
    changeTheme (theme) {
      this.$store.dispatch('changeTheme', theme)
      this.close()
    },
    selectItem () {
      const item = this.filteredItems[this.selectedIndex]
      if (item && item.action) {
        item.action()
        this.close()
      }
    }
  }
}
</script>

<style lang="less" scoped>
.command-palette-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  z-index: 10000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.command-palette-container {
  width: 100%;
  max-width: 640px;
  background: #0a0a0a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(38, 227, 255, 0.1);
  overflow: hidden;
  animation: slideInDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.palette-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  gap: 12px;
  background: rgba(255, 255, 255, 0.02);

  .search-icon {
    font-size: 20px;
    color: #4ade80;
  }

  input {
    flex: 1;
    background: transparent;
    border: none;
    color: white;
    font-size: 16px;
    outline: none;
    &::placeholder {
      color: #475569;
    }
  }

  .esc-hint {
    font-size: 10px;
    font-weight: 800;
    color: #475569;
    padding: 2px 6px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
}

.palette-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 8px;

  .no-results {
    padding: 32px;
    text-align: center;
    color: #64748b;
    font-style: italic;
  }
}

.result-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-radius: 12px;
  cursor: pointer;
  gap: 16px;
  transition: all 0.2s;

  &.active {
    background: rgba(38, 227, 255, 0.1);
    .item-icon {
      background: rgba(38, 227, 255, 0.2);
      color: #26e3ff;
    }
    .item-name {
      color: #26e3ff;
    }
  }

  .item-icon {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    font-size: 18px;
    color: #94a3b8;
    transition: all 0.2s;
  }

  .item-info {
    flex: 1;
    display: flex;
    flex-direction: column;

    .item-name {
      font-size: 14px;
      font-weight: 600;
      color: #e2e8f0;
    }

    .item-desc {
      font-size: 12px;
      color: #64748b;
    }
  }

  .item-shortcut {
    font-family: inherit;
    font-size: 11px;
    color: #475569;
  }
}

.palette-footer {
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.01);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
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
    letter-spacing: 1px;
    color: #10b981;
    text-transform: uppercase;
    opacity: 0.6;
  }
}

/* Animations */
@keyframes slideInDown {
  from { opacity: 0; transform: translateY(-20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.palette-fade-enter-active, .palette-fade-leave-active {
  transition: opacity 0.2s ease;
}
.palette-fade-enter, .palette-fade-leave-to {
  opacity: 0;
}
</style>
