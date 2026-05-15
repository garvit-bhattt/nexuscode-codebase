<template>
  <div class="lobby">
    <div class="lobby-header">
      <h1>My Viva Sessions</h1>
      <p>Join scheduled AI viva sessions below.</p>
    </div>

    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <div class="alert alert-info" v-if="!loading && sessions.length === 0 && !error">
      No viva sessions available right now.
    </div>

    <table class="table" v-if="!loading">
      <thead>
        <tr>
          <th>Title</th>
          <th>Subject</th>
          <th>Status</th>
          <th>Scheduled</th>
          <th>Qns</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in availableSessions" :key="s.id">
          <td>{{ s.title }}</td>
          <td>{{ s.subject_name }}</td>
          <td>
            <span class="tag" :class="s.status_display === 'Active' ? 'tag-success' : 'tag-info'">
              {{ s.status_display }}
            </span>
          </td>
          <td>{{ formatDate(s.scheduled_start) }}</td>
          <td>{{ s.total_questions }}</td>
          <td>
            <button v-if="s.status_display && s.status_display.toLowerCase() === 'active'"
                    class="btn btn-primary"
                    @click="joinViva(s)">Start Viva</button>
            <span v-else class="tag tag-info">Upcoming</span>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="loading" class="text-center mt-24">
      <div class="spinner"></div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'VivaLobby',
  data () {
    return { loading: false, error: '' }
  },
  computed: {
    ...mapState('viva', ['sessions']),
    availableSessions () {
      const active = v => ['active', 'scheduled'].includes((v || '').toLowerCase())
      return (this.sessions || []).filter(s => active(s.status_display))
    }
  },
  mounted () { this.loadData() },
  methods: {
    ...mapActions('viva', ['fetchSessions']),
    async loadData () {
      this.loading = true
      this.error = ''
      try {
        await this.fetchSessions()
      } catch (e) {
        this.error = e.message || 'Failed to load sessions'
      }
      this.loading = false
    },
    async joinViva (session) {
      this.$router.push(`/viva/student/session/${session.id}`)
    },
    formatDate (d) {
      if (!d) return ''
      return new Date(d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.lobby { max-width: 960px; margin: 0 auto; padding: 32px 24px; }
.lobby-header { margin-bottom: 24px; }
.lobby-header p { color: var(--slate); font-size: 14px; }
</style>
