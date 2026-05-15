<template>
  <div class="viva-dashboard">
    <div class="dashboard-header">
      <h1>AI Viva Dashboard</h1>
      <Button type="primary" @click="$router.push('/viva/create')">
        Schedule New Viva
      </Button>
    </div>

    <Row :gutter="20" class="stats-row">
      <Col :span="6">
        <Card>
          <Statistic title="Total Sessions" :value="dashboard.total_sessions || 0" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="Active Now" :value="dashboard.active_sessions || 0" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="Avg Score" :value="dashboard.average_score || 0" suffix="%" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="Pass Rate" :value="dashboard.pass_rate || 0" suffix="%" />
        </Card>
      </Col>
    </Row>

    <Card class="section">
      <h2 slot="title">Your Viva Sessions</h2>
      <Table :data="sessions" :columns="sessionColumns" border stripe
             :loading="loading" @on-row-click="viewSession">
      </Table>
    </Card>

    <Card class="section">
      <h2 slot="title">Subjects</h2>
      <Table :data="subjects" :columns="subjectColumns" border stripe>
      </Table>
    </Card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'VivaDashboard',
  data () {
    return {
      loading: false,
      sessionColumns: [
        { title: 'Title', key: 'title', sortable: true },
        { title: 'Subject', key: 'subject_name' },
        { title: 'Status', key: 'status_display' },
        { title: 'Scheduled', key: 'scheduled_start', render: (h, p) => h('span', this.$moment(p.row.scheduled_start).format('MMM D, YYYY h:mm A')) },
        { title: 'Questions', key: 'total_questions' },
        { title: 'Participants', key: 'participant_count' }
      ],
      subjectColumns: [
        { title: 'Title', key: 'title', sortable: true },
        { title: 'Documents', key: 'document_count' },
        { title: 'Sessions', key: 'session_count' },
        { title: 'Created', key: 'created_at', render: (h, p) => h('span', this.$moment(p.row.created_at).format('MMM D, YYYY')) }
      ]
    }
  },
  computed: {
    ...mapState('viva', ['subjects', 'sessions', 'dashboard'])
  },
  mounted () {
    this.loadData()
  },
  methods: {
    ...mapActions('viva', ['fetchSubjects', 'fetchSessions', 'fetchDashboard']),
    async loadData () {
      this.loading = true
      await Promise.all([
        this.fetchSubjects(),
        this.fetchSessions(),
        this.fetchDashboard()
      ])
      this.loading = false
    },
    viewSession (row) {
      this.$router.push(`/viva/results/${row.id}`)
    }
  }
}
</script>

<style scoped>
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.stats-row {
  margin-bottom: 20px;
}
.section {
  margin-bottom: 20px;
}
</style>
