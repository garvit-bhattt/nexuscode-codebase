<template>
  <div class="viva-session">
    <!-- Cameras (fixed overlay) -->
    <CamPanel :sessionId="$route.params.sessionId" />

    <!-- Loading -->
    <div v-if="loading" class="text-center" style="padding:80px 0">
      <div class="spinner"></div>
      <p style="margin-top:16px">Setting up your AI Viva session...</p>
    </div>

    <!-- Greeting -->
    <div v-else-if="showGreeting" class="greeting max-w-600 mx-auto">
      <div class="card text-center">
        <div class="avatar">AI</div>
        <h2>Your AI Mentor is Ready</h2>
        <p class="slate">{{ greetingMessage }}</p>
        <hr class="divider" />
        <h3>Viva Details</h3>
        <p><strong>Subject:</strong> {{ session.subject_name }}</p>
        <p><strong>Questions:</strong> {{ session.total_questions }}</p>
        <p><strong>Time per Question:</strong> {{ session.time_per_question }}s</p>
        <div v-if="session.require_proctoring" class="alert alert-warning mt-16">
          This viva is proctored. Stay in full-screen mode throughout.
        </div>
        <button class="btn btn-primary mt-24" @click="startViva" :disabled="starting">
          {{ starting ? 'Starting...' : 'Start Viva' }}
        </button>
      </div>
    </div>

    <!-- Active Viva -->
    <div v-else-if="vivaInProgress && currentQuestion" class="active">
      <div class="max-w-600 mx-auto">
        <!-- Progress & Timer -->
        <div class="flex items-center justify-between mb-16">
          <span style="font-size:13px;color:var(--slate)">
            Q{{ currentQuestion.question_instance.order }}/{{ session.total_questions }}
          </span>
          <span class="timer" :class="{ 'timer-warn': timeLeft < 60 }">
            {{ formatTime(timeLeft) }}
          </span>
        </div>

        <!-- Mentor message -->
        <div class="card mb-16">
          <div class="flex items-center gap-8" style="margin-bottom:12px">
            <div class="avatar sm">AI</div>
            <div>
              <strong style="color:var(--white)">AI Mentor</strong>
              <p style="font-size:12px;color:var(--slate)">{{ phaseName }}</p>
            </div>
          </div>
          <p>{{ currentQuestion.message }}</p>
          <div v-if="currentQuestion.question_instance.question_detail" class="detail-box">
            <h4>{{ currentQuestion.question_instance.question_detail.title }}</h4>
            <p>{{ currentQuestion.question_instance.question_detail.description }}</p>
          </div>
        </div>

        <!-- Answer -->
        <div class="card mb-16">
          <h4>{{ phaseName }} — Your Answer</h4>
          <textarea class="input mt-16" :rows="currentPhase === 'code' ? 6 : 4"
                    v-model="answerText"
                    :placeholder="currentPhase === 'code' ? 'Write your code here...' : 'Type your answer here...'"></textarea>
          <div class="flex gap-8 mt-16">
            <button class="btn btn-primary" @click="submitAnswer" :disabled="!answerText.trim() || submitting">
              {{ submitting ? 'Submitting...' : 'Submit Answer' }}
            </button>
            <button class="btn btn-ghost" @click="skipQuestion">Skip</button>
          </div>
        </div>

        <!-- Feedback -->
        <div v-if="lastFeedback" class="card" style="border-color:var(--primary)">
          <h4>AI Feedback</h4>
          <p>{{ lastFeedback }}</p>
          <div v-if="lastScore !== null" class="score" :class="scoreClass">
            Score: {{ lastScore }}/100
          </div>
        </div>
      </div>
    </div>

    <!-- Completed -->
    <div v-else-if="vivaComplete" class="text-center" style="padding:80px 0">
      <div style="font-size:48px;margin-bottom:16px">✓</div>
      <h2>Viva Completed!</h2>
      <p style="color:var(--slate)">You scored {{ result ? result.participant.percentage : 0 }}%</p>
      <div class="flex gap-8 justify-center mt-24">
        <button class="btn btn-primary" @click="viewResult">View Results</button>
        <button class="btn btn-ghost" @click="$router.push('/viva/student')">Back to Lobby</button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import CamPanel from '@/components/CamPanel.vue'

export default {
  name: 'AIVivaSession',
  components: { CamPanel },
  data () {
    return {
      loading: true, starting: false, submitting: false,
      showGreeting: false, answerText: '',
      lastFeedback: null, lastScore: null,
      timeLeft: 0, timerInterval: null,
      greetingMessage: 'Hello! I\'m your AI mentor for this viva. I\'ll be asking questions based on the subject material. Let\'s begin.'
    }
  },
  computed: {
    ...mapState('viva', ['currentSession', 'currentParticipant', 'currentQuestion',
                         'vivaInProgress', 'vivaComplete', 'result']),
    session () { return this.currentSession || {} },
    currentPhase () { return this.currentQuestion?.question_instance?.current_phase || 'approach' },
    phaseName () {
      const names = { approach: 'Phase 1: Approach', complexity: 'Phase 2: Complexity Analysis', code: 'Phase 3: Code Implementation' }
      return names[this.currentPhase] || this.currentPhase
    },
    scoreClass () {
      if (this.lastScore >= 80) return 'score-high'
      if (this.lastScore >= 50) return 'score-med'
      return 'score-low'
    }
  },
  mounted () { this.initSession() },
  beforeDestroy () { if (this.timerInterval) clearInterval(this.timerInterval) },
  methods: {
    ...mapActions('viva', ['fetchSession', 'fetchCurrentQuestion', 'fetchResult']),
    ...mapActions('viva', { doStartViva: 'startViva', doSubmitAnswer: 'submitAnswer' }),
    async initSession () {
      const sessionId = this.$route.params.sessionId
      await this.fetchSession(sessionId)
      this.loading = false
      this.showGreeting = true
    },
    async startViva () {
      this.starting = true
      const res = await this.doStartViva(this.$route.params.sessionId)
      if (res.error === null) {
        this.showGreeting = false
        this.$store.commit('viva/SET_VIVA_IN_PROGRESS', true)
        await this.loadCurrentQuestion()
        this.startTimer()
      } else {
        alert(res.data || 'Failed to start viva')
      }
      this.starting = false
    },
    startTimer () {
      this.timeLeft = this.session.time_per_question || 300
      if (this.timerInterval) clearInterval(this.timerInterval)
      this.timerInterval = setInterval(() => {
        this.timeLeft--
        if (this.timeLeft <= 0) this.submitAnswer(true)
      }, 1000)
    },
    async loadCurrentQuestion () {
      if (!this.currentParticipant?.id) return
      await this.fetchCurrentQuestion(this.currentParticipant.id)
      if (this.vivaComplete) await this.loadResult()
    },
    async submitAnswer (timeout) {
      if (!this.answerText.trim() && !timeout) return
      this.submitting = true
      const res = await this.doSubmitAnswer({
        question_instance_id: this.currentQuestion.question_instance.id,
        phase: this.currentPhase,
        answer_text: this.answerText || '(skipped)',
        time_taken: (this.session.time_per_question || 300) - this.timeLeft
      })
      if (res.error === null) {
        this.lastScore = res.data.score
        this.lastFeedback = res.data.feedback
        this.answerText = ''
        if (res.data.all_questions_done) {
          if (this.timerInterval) clearInterval(this.timerInterval)
          this.$store.commit('viva/SET_VIVA_COMPLETE', true)
          this.$store.commit('viva/SET_VIVA_IN_PROGRESS', false)
          await this.loadResult()
        } else if (res.data.completed) {
          this.startTimer()
          await this.loadCurrentQuestion()
        } else {
          this.startTimer()
        }
      }
      this.submitting = false
    },
    skipQuestion () { this.answerText = ''; this.submitAnswer() },
    async loadResult () {
      if (this.currentParticipant?.id) await this.fetchResult(this.currentParticipant.id)
    },
    viewResult () {
      if (this.currentParticipant?.id) this.$router.push(`/viva/student/result/${this.currentParticipant.id}`)
    },
    formatTime (s) { return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}` }
  }
}
</script>

<style scoped>
.viva-session { padding: 32px 24px; }
.greeting { margin-top: 40px; }
.avatar {
  width: 56px; height: 56px; border-radius: 50%;
  background: var(--primary); color: #fff;
  display: inline-flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 18px; margin-bottom: 16px;
}
.avatar.sm { width: 40px; height: 40px; font-size: 14px; margin-bottom: 0; }
.slate { color: var(--slate); }
.divider { border: none; border-top: 1px solid #2a2a2a; margin: 16px 0; }
.timer { font-size: 28px; font-weight: 700; font-family: monospace; color: var(--white); }
.timer-warn { color: var(--danger); animation: pulse 1s infinite; }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
.detail-box { background: var(--dark-zinc); padding: 16px; border-radius: 8px; margin-top: 12px; }
.detail-box h4 { margin-bottom: 4px; }
.detail-box p { font-size: 14px; color: var(--slate); }
.score { display: inline-block; padding: 4px 12px; border-radius: 4px; font-weight: 600; margin-top: 8px; }
.score-high { background: rgba(34,197,94,0.15); color: #22c55e; }
.score-med { background: rgba(251,191,36,0.15); color: var(--amber); }
.score-low { background: rgba(239,68,68,0.15); color: var(--danger); }
</style>
