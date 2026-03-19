<template>
  <div class="setting-main appearance-setting">
    <div class="section-title">Appearance</div>
    <p class="section-desc">Choose your preferred interface theme. Changes apply instantly and are saved to your browser.</p>

    <div class="theme-selection-grid">
      <div
        v-for="t in themes"
        :key="t.id"
        class="theme-card"
        :class="{ active: currentTheme === t.id }"
        @click="onThemeChange(t.id)"
      >
        <div class="theme-preview" :style="previewStyle(t)">
          <div class="preview-bar" :style="{ background: t.primary }"></div>
          <div class="preview-dots">
            <span :style="{ background: t.secondary }"></span>
            <span :style="{ background: t.accent }"></span>
          </div>
          <div class="preview-glass"></div>
        </div>
        <div class="theme-info">
          <div class="theme-name">{{ t.name }}</div>
          <div class="theme-desc">{{ t.desc }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'

export default {
  name: 'AppearanceSetting',
  data () {
    return {
      themes: [
        {
          id: 'arctic-sapphire',
          name: 'Arctic Sapphire',
          desc: 'Professional Blue & Cyan',
          bg: '#080c18',
          primary: '#3b82f6',
          secondary: '#06b6d4',
          accent: '#8b5cf6'
        },
        {
          id: 'nebula-violet',
          name: 'Nebula Violet',
          desc: 'Bold Purple & Fuchsia',
          bg: '#08051a',
          primary: '#a855f7',
          secondary: '#ec4899',
          accent: '#f472b6'
        },
        {
          id: 'emerald-circuit',
          name: 'Emerald Circuit',
          desc: 'Hacker Green & Teal',
          bg: '#040d0a',
          primary: '#22c55e',
          secondary: '#14b8a6',
          accent: '#2dd4bf'
        },
        {
          id: 'solar-forge',
          name: 'Solar Forge',
          desc: 'High-Energy Orange & Gold',
          bg: '#0c0806',
          primary: '#f97316',
          secondary: '#eab308',
          accent: '#fb923c'
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['theme']),
    currentTheme () {
      return this.theme
    }
  },
  methods: {
    ...mapActions(['changeTheme']),
    onThemeChange (themeId) {
      this.changeTheme(themeId)
    },
    previewStyle (t) {
      return {
        background: `radial-gradient(circle at top right, ${t.primary}33, ${t.bg})`
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../../../styles/theme.less';

.appearance-setting {
  .section-title {
    font-size: 22px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    margin-bottom: 8px;
  }

  .section-desc {
    color: var(--nexus-text-secondary);
    margin-bottom: 30px;
    font-size: 14px;
    opacity: 0.8;
  }
}

.theme-selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

.theme-card {
  background: var(--nexus-surface);
  border: 2px solid transparent;
  border-radius: 16px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-6px) scale(1.02);
    border-color: var(--nexus-text-muted);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);

    .theme-preview .preview-glass {
      transform: translateX(100%);
    }
  }

  &.active {
    border-color: var(--nexus-primary);
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.3), inset 0 0 0 1px var(--nexus-primary);

    &::after {
      content: '✓ ACTIVE';
      position: absolute;
      top: 12px;
      right: 12px;
      font-size: 10px;
      font-weight: 800;
      color: var(--nexus-primary);
      letter-spacing: 1px;
      background: rgba(0, 0, 0, 0.4);
      padding: 4px 10px;
      border-radius: 6px;
      z-index: 2;
    }
  }

  .theme-preview {
    height: 120px;
    border-radius: 10px;
    margin-bottom: 16px;
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.05);

    .preview-bar {
      position: absolute;
      bottom: 15px;
      right: 15px;
      width: 50px;
      height: 6px;
      border-radius: 10px;
      box-shadow: 0 0 12px currentColor;
    }

    .preview-dots {
      position: absolute;
      bottom: 15px;
      left: 15px;
      display: flex;
      gap: 6px;

      span {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        box-shadow: 0 0 8px currentColor;
      }
    }

    .preview-glass {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.06),
        transparent
      );
      transition: transform 0.6s ease;
    }
  }

  .theme-info {
    .theme-name {
      font-weight: 700;
      color: var(--nexus-text-primary);
      font-size: 16px;
      margin-bottom: 4px;
    }

    .theme-desc {
      font-size: 13px;
      color: var(--nexus-text-secondary);
      opacity: 0.6;
    }
  }
}
</style>
