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
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key && e.key.toLowerCase() === 'k'
      const isCmdShiftP = (e.metaKey || e.ctrlKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'p'
      
      if (isCmdK || isCmdShiftP) {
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
        { name: 'Cyber Monolith', description: 'Absolute Deep Zinc (Dark)', icon: 'ios-moon', action: () => this.changeTheme('cyber-monolith') },
        { name: 'Claude Light', description: 'Warm Parchment Editorial (Light)', icon: 'ios-sunny', action: () => this.changeTheme('claude-light') },
        { name: 'Onyx Stealth', description: 'Classic Minimalist Zinc', icon: 'ios-moon', action: () => this.changeTheme('onyx-stealth') }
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
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 10001;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.command-palette-container {
  width: 100%;
  max-width: 600px;
  background: rgba(10, 10, 12, 0.95);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255, 255, 255, 0.05);
  overflow: hidden;
  animation: modalEnter 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.palette-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  gap: 12px;
  background: rgba(255, 255, 255, 0.02);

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
    }

    .item-desc {
      font-size: 12px;
      color: #64748b;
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

.palette-footer {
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
    letter-spacing: 1px;
    color: #10b981;
    text-transform: uppercase;
    opacity: 0.6;
  }
}

@keyframes modalEnter {
  from { opacity: 0; transform: translateY(-30px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.palette-fade-enter-active, .palette-fade-leave-active {
  transition: opacity 0.2s ease;
}
.palette-fade-enter, .palette-fade-leave-to {
  opacity: 0;
}
</style>
