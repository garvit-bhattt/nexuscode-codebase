<template>
  <div class="viva-results">
    <Button @click="$router.push('/viva')" style="margin-bottom: 16px">
      &larr; Back to Dashboard
    </Button>

    <Card v-if="session">
      <h1 slot="title">{{ session.title }}</h1>
      <Row :gutter="16">
        <Col :span="6">
          <Statistic title="Participants" :value="participants.length" />
        </Col>
        <Col :span="6">
          <Statistic title="Avg Score" :value="averageScore" suffix="%" />
        </Col>
        <Col :span="6">
          <Statistic title="Pass Rate" :value="passRate" suffix="%" />
        </Col>
        <Col :span="6">
          <Statistic title="Flagged" :value="flaggedCount" />
        </Col>
      </Row>
    </Card>

    <Card class="section">
      <h2 slot="title">Leaderboard</h2>
      <Table :data="leaderboard" :columns="rankColumns" border stripe></Table>
    </Card>

    <Card class="section">
      <h2 slot="title">All Participants</h2>
      <Table :data="participants" :columns="participantColumns" border stripe>
        <template slot-scope="{ row }" slot="action">
          <Button size="small" @click="viewDetail(row)">View Detail</Button>
        </template>
      </Table>
    </Card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'VivaResults',
  data () {
    return {
      rankColumns: [
        { title: 'Rank', key: 'rank' },
        { title: 'Student', key: 'student_name' },
        { title: 'Score', key: 'percentage', sortable: true },
        { title: 'Passed', key: 'passed', render: (h, p) => h('Tag', { props: { color: p.row.passed ? 'green' : 'red' } }, p.row.passed ? 'Yes' : 'No') },
        { title: 'Flagged', key: 'flagged', render: (h, p) => p.row.flagged ? h('Tag', { props: { color: 'red' } }, 'Yes') : h('span', '-') }
      ],
      participantColumns: [
        { title: 'Student', key: 'student_name' },
        { title: 'Attempt', key: 'attempt_no' },
        { title: 'Status', key: 'status' },
        { title: 'Score', key: 'percentage', sortable: true },
        { title: 'Passed', key: 'passed', render: (h, p) => h('Tag', { props: { color: p.row.passed ? 'green' : 'red' } }, p.row.passed ? 'Yes' : 'No') },
        { title: 'Actions', slot: 'action' }
      ]
    }
  },
  computed: {
    ...mapState('viva', ['session', 'participants', 'leaderboard']),
    averageScore () {
      if (!this.participants.length) return 0
      const total = this.participants.reduce((s, p) => s + p.percentage, 0)
      return (total / this.participants.length).toFixed(1)
    },
    passRate () {
      if (!this.participants.length) return 0
      const passed = this.participants.filter(p => p.passed).length
      return ((passed / this.participants.length) * 100).toFixed(1)
    },
    flaggedCount () {
      return this.participants.filter(p => p.flagged).length
    }
  },
  mounted () {
    this.loadData()
  },
  methods: {
    ...mapActions('viva', ['fetchSession', 'fetchLeaderboard']),
    async loadData () {
      const sessionId = this.$route.params.sessionId
      await Promise.all([
        this.fetchSession(sessionId),
        this.fetchLeaderboard(sessionId)
      ])
      // Fetch participants
      try {
        const res = await vivaApi.getParticipants(sessionId)
        if (res.error === null) {
          this.$store.commit('viva/SET_PARTICIPANTS', res.data)
        }
      } catch (e) { /* ignore */ }
    },
    viewDetail (participant) {
      this.$router.push(`/viva/student/result/${participant.id}`)
    }
  }
}
</script>

<style scoped>
.section {
  margin-top: 20px;
}
</style>
