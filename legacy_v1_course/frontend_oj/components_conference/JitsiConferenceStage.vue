<template>
  <section class="jitsi-stage panel-surface">
    <div class="jitsi-stage__head">
      <div>
        <span class="stage-kicker">Jitsi stage</span>
        <h2>{{ session.title }}</h2>
        <p>{{ session.description }}</p>
      </div>

      <div class="jitsi-stage__badge" :class="badgeClass">
        <span>{{ stageLabel }}</span>
      </div>
    </div>

    <div class="jitsi-stage__body">
      <div ref="stageNode" class="jitsi-stage__frame"></div>

      <div v-if="isLoading" class="jitsi-stage__overlay">
        <strong>Connecting to Jitsi</strong>
        <p>Loading the embedded room for {{ session.roomName }} inside this page.</p>
      </div>

      <div v-else-if="errorMessage" class="jitsi-stage__overlay jitsi-stage__overlay--error">
        <strong>Conference embed unavailable</strong>
        <p>{{ errorMessage }}</p>

        <div class="jitsi-stage__actions">
          <button class="action action-primary" type="button" @click="retry">Reload room</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { buildConferenceJoinUrl } from '../../services/conference/session'
import { createConferenceApi } from '../../services/conference/jitsi'

export default {
  name: 'JitsiConferenceStage',
  props: {
    session: {
      type: Object,
      required: true
    },
    displayName: {
      type: String,
      default: 'Nexus Student'
    }
  },
  data() {
    return {
      api: null,
      isLoading: true,
      errorMessage: '',
      loadTimeout: null
    }
  },
  computed: {
    joinUrl() {
      return this.session.joinUrl || buildConferenceJoinUrl(this.session.domain, this.session.roomName)
    },
    stageLabel() {
      if (this.errorMessage) {
        return 'Offline'
      }

      if (this.api) {
        return 'Ready'
      }

      return this.isLoading ? 'Connecting' : 'Ready'
    },
    badgeClass() {
      return {
        'jitsi-stage__badge--error': !!this.errorMessage,
        'jitsi-stage__badge--live': !!this.api && !this.errorMessage
      }
    }
  },
  mounted() {
    this.mountConference()
  },
  beforeDestroy() {
    this.disposeConference()
    this.clearLoadWatch()
  },
  methods: {
    async mountConference() {
      this.disposeConference()
      this.clearLoadWatch()
      this.isLoading = true
      this.errorMessage = ''

      if (!this.$refs.stageNode) {
        return
      }

      this.loadTimeout = window.setTimeout(() => {
        if (this.isLoading) {
          this.isLoading = false
          this.errorMessage = 'The embedded Jitsi room is taking too long to load. Reload the room to try again.'
          this.$emit('error', new Error(this.errorMessage))
        }
      }, 30000)

      try {
        this.api = await createConferenceApi(this.session, this.$refs.stageNode, this.displayName)
        this.registerListeners()
        this.clearLoadWatch()
        this.isLoading = false
        this.$emit('ready', this.api)
      } catch (error) {
        this.clearLoadWatch()
        this.isLoading = false
        this.errorMessage = error && error.message ? error.message : 'Unable to load the Jitsi room.'
        this.$emit('error', error)
      }
    },
    clearLoadWatch() {
      if (this.loadTimeout) {
        window.clearTimeout(this.loadTimeout)
        this.loadTimeout = null
      }
    },
    registerListeners() {
      if (!this.api) {
        return
      }

      this.api.addListener('videoConferenceJoined', () => {
        this.$emit('joined')
      })

      this.api.addListener('videoConferenceLeft', () => {
        this.$emit('left')
      })

      this.api.addListener('readyToClose', () => {
        this.$emit('ready-to-close')
      })
    },
    disposeConference() {
      if (this.api && typeof this.api.dispose === 'function') {
        this.api.dispose()
      }

      this.api = null
    },
    reloadRoom() {
      this.mountConference()
    },
    retry() {
      this.reloadRoom()
    }
  }
}
</script>

<style scoped>
.jitsi-stage {
  display: grid;
  gap: 18px;
  padding: 20px;
}

.jitsi-stage__head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.stage-kicker {
  display: inline-flex;
  margin-bottom: 8px;
  color: var(--nexus-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.jitsi-stage__head h2 {
  margin: 0;
  color: var(--nexus-text-primary);
  font-size: 20px;
}

.jitsi-stage__head p {
  margin: 6px 0 0;
  color: var(--nexus-text-secondary);
  line-height: 1.6;
}

.jitsi-stage__badge {
  padding: 10px 14px;
  border-radius: 999px;
  border: 1px solid var(--nexus-border);
  color: var(--nexus-text-secondary);
  background: rgba(255, 255, 255, 0.02);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.jitsi-stage__badge--live {
  border-color: rgba(0, 255, 163, 0.35);
  color: #00ffa3;
}

.jitsi-stage__badge--error {
  border-color: rgba(255, 96, 96, 0.35);
  color: #ff9090;
}

.jitsi-stage__body {
  position: relative;
  min-height: 640px;
  border-radius: var(--nexus-radius-lg);
  overflow: hidden;
  border: 1px solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.jitsi-stage__frame {
  width: 100%;
  min-height: 640px;
}

.jitsi-stage__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  background: linear-gradient(180deg, rgba(10, 10, 10, 0.78), rgba(8, 8, 8, 0.92));
  color: var(--nexus-text-primary);
}

.jitsi-stage__overlay p {
  max-width: 420px;
  margin: 0;
  color: var(--nexus-text-secondary);
  line-height: 1.6;
}

.jitsi-stage__overlay--error {
  background: linear-gradient(180deg, rgba(36, 12, 12, 0.9), rgba(12, 8, 8, 0.95));
}

.jitsi-stage__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 720px) {
  .jitsi-stage__head {
    flex-direction: column;
  }

  .jitsi-stage__body,
  .jitsi-stage__frame {
    min-height: 520px;
  }
}
</style>