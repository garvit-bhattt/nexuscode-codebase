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
          <div class="preview-shimmer"></div>
          <div class="preview-bar" :style="{ background: t.primary, color: t.primary }"></div>
          <div class="preview-dots">
            <span :style="{ background: t.secondary, color: t.secondary }"></span>
            <span :style="{ background: t.accent, color: t.accent }"></span>
          </div>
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
          id: 'cyber-monolith',
          name: 'Cyber Monolith',
          desc: 'The definitive high-voltage aesthetic for NexusCode.',
          bg: '#050508',
          primary: '#00f2ff',
          secondary: '#6366f1',
          accent: '#ffffff'
        },
        {
          id: 'claude-light',
          name: 'Claude Light',
          desc: 'Warm parchment & editorial precision (Light).',
          bg: '#f5f4ed',
          primary: '#141413',
          secondary: '#c96442',
          accent: '#6e6e66'
        },
        {
          id: 'onyx-stealth',
          name: 'Onyx Stealth',
          desc: 'Classic high-end minimalist zinc night mode.',
          bg: '#09090b',
          primary: '#f4f4f5',
          secondary: '#71717a',
          accent: '#6366f1'
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['theme']),
    currentTheme () {
      return this.theme || 'cyber-monolith'
    }
  },
  methods: {
    ...mapActions(['changeTheme']),
    onThemeChange (themeId) {
      this.changeTheme(themeId)
    },
    previewStyle (t) {
      return {
        background: t.bg,
        border: `var(--nexus-border-width) solid ${t.primary}22`
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../../../styles/theme.less';

.appearance-setting {
  max-width: 1200px;
  
  .section-title {
    font-size: 24px;
    font-weight: 800;
    color: var(--nexus-text-primary);
    margin-bottom: 4px;
    letter-spacing: -0.03em;
  }

  .section-desc {
    color: var(--nexus-text-secondary);
    margin-bottom: 40px;
    font-size: 15px;
    font-weight: 500;
  }
}

.theme-selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 32px;
}

.theme-card {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border);
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s ease-out;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-4px);
    border-color: var(--nexus-primary);
    background: var(--nexus-surface-hover);
    
    .theme-preview .preview-shimmer {
      transform: translateX(100%);
    }
  }

  &.active {
    border-color: var(--nexus-primary);
    background: var(--nexus-surface-active);

    &::after {
      content: 'SELECTED';
      position: absolute;
      top: 15px;
      right: 15px;
      font-size: 10px;
      font-weight: 900;
      color: var(--nexus-primary);
      letter-spacing: 1.5px;
      z-index: 2;
    }
  }

  .theme-preview {
    height: 140px;
    border-radius: 4px;
    margin-bottom: 20px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;

    .preview-shimmer {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.03),
        transparent
      );
      transition: transform 0.6s ease;
    }

    .preview-bar {
      width: 60%;
      height: 2px;
      border-radius: 1px;
      opacity: 0.8;
      box-shadow: 0 0 10px currentColor;
    }

    .preview-dots {
      position: absolute;
      bottom: 20px;
      right: 20px;
      display: flex;
      gap: 12px;

      span {
        width: 8px;
        height: 1px;
        opacity: 0.6;
        background: currentColor;
      }
    }
  }

  .theme-info {
    .theme-name {
      font-weight: 700;
      color: var(--nexus-text-primary);
      font-size: 18px;
      margin-bottom: 4px;
      letter-spacing: -0.01em;
    }

    .theme-desc {
      font-size: 14px;
      color: var(--nexus-text-secondary);
      font-weight: 400;
    }
  }
}
</style>
