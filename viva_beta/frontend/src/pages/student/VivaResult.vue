<template>
  <div class="result-page">
    <div v-if="loading" class="text-center" style="padding:80px 0">
      <div class="spinner"></div>
    </div>

    <div v-else-if="result" class="max-w-600 mx-auto">
      <div class="text-center mb-16">
        <h1>{{ result.session.title }}</h1>
      </div>

      <div class="flex gap-12 mb-16" style="flex-wrap:wrap">
        <div class="card stat">
          <div class="stat-value">{{ result.summary.total_score }}</div>
          <div class="stat-label">Total Score</div>
        </div>
        <div class="card stat">
          <div class="stat-value">{{ result.summary.percentage }}%</div>
          <div class="stat-label">Percentage</div>
        </div>
        <div class="card stat">
          <div class="stat-value" :style="{color: result.summary.passed ? '#22c55e' : 'var(--danger)'}">
            {{ result.summary.passed ? 'Pass' : 'Fail' }}
          </div>
          <div class="stat-label">Status</div>
        </div>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Question</th>
            <th>Score</th>
            <th>Phases</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="q in result.questions" :key="q.question.id">
            <td>{{ q.question.title }}</td>
            <td>{{ q.total_score }}</td>
            <td>
              <span v-for="a in q.answers" :key="a.id"
                    class="tag" :class="a.status === 'correct' ? 'tag-success' : 'tag-warning'"
                    style="margin-right:4px">
                {{ a.phase }}: {{ a.score }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="text-center mt-24">
        <button class="btn btn-ghost" @click="$router.push('/viva/student')">Back to Lobby</button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'VivaResult',
  computed: {
    ...mapState('viva', ['result'])
  },
  data () { return { loading: true } },
  mounted () { this.loadResult() },
  methods: {
    ...mapActions('viva', ['fetchResult']),
    async loadResult () {
      this.loading = true
      await this.fetchResult(this.$route.params.participantId)
      this.loading = false
    }
  }
}
</script>

<style scoped>
.result-page { padding: 32px 24px; }
.stat { flex: 1; min-width: 120px; text-align: center; }
.stat-value { font-size: 28px; font-weight: 700; color: var(--white); }
.stat-label { font-size: 12px; color: var(--slate); text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px; }
</style>
