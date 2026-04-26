<template>
  <div class="conference-page">
    <div class="conference-shell">
      <section class="conference-hero panel-surface">
        <div class="hero-copy">
          <span class="eyebrow">Conference studio</span>
          <h1>{{ session.title }}</h1>
          <p class="hero-copy-text">
            Dedicated Jitsi conferencing surface for live classes, embedded directly inside the app with no external
            room jump.
          </p>

          <div class="hero-actions">
            <button class="action action-primary" type="button" @click="focusStage">Focus stage</button>
            <button class="action" type="button" @click="backToCourse">Back to course</button>
          </div>

          <div class="hero-tags">
            <span>Room {{ session.roomName }}</span>
            <span>{{ session.mentor }}</span>
            <span>{{ session.time }}</span>
          </div>
        </div>

        <aside class="hero-panel">
          <div class="hero-card">
            <span class="panel-label">Session details</span>
            <h2>{{ session.status }}</h2>
            <p class="panel-copy">
              {{ session.description }}
            </p>

            <div class="hero-metrics">
              <div>
                <span>Room name</span>
                <strong>{{ session.roomName }}</strong>
              </div>
              <div>
                <span>Domain</span>
                <strong>{{ session.domain }}</strong>
              </div>
              <div>
                <span>Display name</span>
                <strong>{{ displayName }}</strong>
              </div>
              <div>
                <span>Mode</span>
                <strong>Jitsi</strong>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section class="conference-layout">
        <article class="conference-main">
          <JitsiConferenceStage
            :key="stageKey"
            ref="stage"
            :session="session"
            :display-name="displayName"
            @ready="conferenceState = 'ready'"
            @error="handleStageError"
          />
        </article>

        <aside class="conference-rail">
          <article class="panel-surface side-card">
            <div class="section-head section-head--compact">
              <h2>Conference status</h2>
              <span>{{ conferenceState }}</span>
            </div>

            <div class="key-value-grid key-value-grid--single">
              <div>
                <span>Room</span>
                <strong>{{ session.roomName }}</strong>
              </div>
              <div>
                <span>Mentor</span>
                <strong>{{ session.mentor }}</strong>
              </div>
              <div>
                <span>Embed mode</span>
                <strong>In page</strong>
              </div>
            </div>

            <p v-if="stageError" class="status-error">{{ stageError }}</p>
          </article>

          <article class="panel-surface side-card">
            <div class="section-head section-head--compact">
              <h2>Agenda</h2>
              <span>Live class</span>
            </div>

            <div class="agenda-list">
              <article v-for="item in session.agenda" :key="item.title" class="agenda-item">
                <strong>{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
              </article>
            </div>
          </article>

          <article class="panel-surface side-card">
            <div class="section-head section-head--compact">
              <h2>Participants</h2>
              <span>Current room</span>
            </div>

            <div class="participant-list">
              <div v-for="participant in session.participants" :key="participant.name">
                <strong>{{ participant.name }}</strong>
                <span>{{ participant.role }}</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </div>
  </div>
</template>

<script>
import JitsiConferenceStage from '../../components/conference/JitsiConferenceStage.vue'
import { buildConferenceSessionFromRoute, normalizeConferenceSession } from '../../services/conference/session'
import api from '../../api.js'

export default {
  name: 'ConferenceRoom',
  components: {
    JitsiConferenceStage
  },
  data() {
    return {
      conferenceState: 'connecting',
      stageError: '',
      sessionConfig: null
    }
  },
  computed: {
    session() {
      const routeSession = buildConferenceSessionFromRoute(this.$route || {})
      if (this.sessionConfig) {
        return normalizeConferenceSession({
          ...routeSession,
          ...this.sessionConfig
        })
      }
      return routeSession
    },
    displayName() {
      const user = this.$store && this.$store.getters ? this.$store.getters.user || {} : {}
      return user.nickname || user.username || user.real_name || 'Nexus Student'
    },
    stageKey() {
      return [this.session.id, this.session.roomName, this.session.joinUrl].filter(Boolean).join(':')
    }
  },
  mounted() {
    this.fetchSession()
  },
  methods: {
    async fetchSession() {
      const rawSessionId = this.$route.params.roomId || this.$route.query.id
      const sessionId = Number(rawSessionId)

      if (!Number.isFinite(sessionId)) {
        this.stageError = 'Invalid live session id.'
        this.conferenceState = 'offline'
        return
      }

      if (!sessionId) {
        return
      }

      try {
        const res = await api.joinSessionRoom(sessionId)
        const data = res.data.data
        // Response format: {room_name, domain, join_url, session_title}
        this.sessionConfig = {
          title: data.session_title,
          roomName: data.room_name,
          domain: data.domain,
          joinUrl: data.computed_join_url || data.join_url,
          id: sessionId
        }
      } catch (err) {
        let msg = ''
        if (err && err.response && err.response.data && err.response.data.data) {
           msg = err.response.data.data
        } else if (err && err.message) {
           msg = err.message
        }
        this.stageError = 'Failed to join the live session. ' + msg
        this.conferenceState = 'offline'
      }
    },
    focusStage() {
      if (this.$refs.stage && this.$refs.stage.$el) {
        this.$refs.stage.$el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    backToCourse() {
      this.$router.push({ name: 'course' })
    },
    handleStageError(error) {
      this.conferenceState = 'offline'
      this.stageError = error && error.message ? error.message : 'Unable to load the conference stage.'
    }
  }
}
</script>

<style scoped>
.conference-page {
  min-height: 100vh;
  padding: 100px 20px 56px;
  background: var(--nexus-bg);
  color: var(--nexus-text-primary);
}

.conference-shell {
  max-width: 1360px;
  margin: 0 auto;
  display: grid;
  gap: 16px;
}

.panel-surface {
  background: var(--nexus-surface);
  border: 1px solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  transition: var(--nexus-transition);
}

.conference-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(300px, 0.85fr);
  gap: 16px;
  padding: 24px;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.eyebrow,
.panel-label,
.card-kicker {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--nexus-primary);
}

.hero-copy h1 {
  margin: 12px 0 10px;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.05;
  letter-spacing: -0.04em;
}

.hero-copy-text,
.panel-copy,
.agenda-item p,
.participant-list span,
.key-value-grid span {
  color: var(--nexus-text-secondary);
  line-height: 1.65;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--nexus-border);
  background: transparent;
  color: var(--nexus-text-primary);
  font-weight: 700;
  cursor: pointer;
  transition: var(--nexus-transition);
}

.action:hover {
  border-color: var(--nexus-border-hover);
  background: rgba(255, 255, 255, 0.03);
}

.action-primary {
  background: var(--nexus-primary);
  border-color: var(--nexus-primary);
  color: #000;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.hero-tags span {
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
  color: var(--nexus-text-secondary);
  font-size: 12px;
}

.hero-panel {
  display: flex;
  align-items: stretch;
}

.hero-card,
.side-card {
  width: 100%;
  padding: 20px;
  border-radius: var(--nexus-radius-lg);
  border: 1px solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.015);
}

.hero-card h2,
.section-head h2,
.section-head h3,
.agenda-item strong,
.participant-list strong {
  margin: 8px 0 10px;
  color: var(--nexus-text-primary);
}

.hero-metrics,
.key-value-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.hero-metrics div,
.key-value-grid div,
.participant-list div {
  padding: 12px 14px;
  border-radius: var(--nexus-radius);
  border: 1px solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.conference-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(300px, 0.8fr);
  gap: 16px;
}

.conference-main,
.conference-rail {
  min-width: 0;
}

.conference-rail {
  display: grid;
  gap: 16px;
  align-content: start;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--nexus-border);
}

.section-head--compact {
  margin-bottom: 14px;
  padding-bottom: 12px;
}

.section-head span {
  color: var(--nexus-text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.agenda-list,
.participant-list {
  display: grid;
  gap: 12px;
}

.agenda-item p,
.participant-list span {
  display: block;
  margin: 0;
}

.participant-list span {
  margin-top: 6px;
  font-size: 12px;
}

.status-error {
  margin: 12px 0 0;
  color: #ff9090;
  line-height: 1.6;
}

@media (max-width: 1180px) {
  .conference-hero,
  .conference-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .conference-page {
    padding: 18px 14px 48px;
  }
}
</style>