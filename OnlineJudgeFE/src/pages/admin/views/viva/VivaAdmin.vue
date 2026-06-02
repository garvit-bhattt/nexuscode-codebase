<template>
  <div class="viva-admin view">
    <Panel title="AI Viva System (β)">
      <el-tabs v-model="activeTab">
        <!-- ════════════════════ TAB 1: DASHBOARD ════════════════════ -->
        <el-tab-pane label="Viva Dashboard" name="dashboard">
          <el-row :gutter="20" style="margin-bottom: 20px">
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.total_sessions || 0 }}</div>
                  <div class="stat-label">Total Sessions</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.active_sessions || 0 }}</div>
                  <div class="stat-label">Active Now</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.average_score || 0 }}%</div>
                  <div class="stat-label">Avg Score</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.pass_rate || 0 }}%</div>
                  <div class="stat-label">Pass Rate</div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-card shadow="never">
            <div slot="header">
              <span>Your Viva Sessions</span>
              <el-button style="float: right" type="primary" size="small"
                         @click="activeTab = 'create'" icon="el-icon-plus">
                Schedule New Viva
              </el-button>
            </div>
            <el-table v-loading="loading" :data="sessions" stripe style="width: 100%">
              <el-table-column prop="title" label="Title" />
              <el-table-column prop="subject_name" label="Subject" />
              <el-table-column label="Status">
                <template slot-scope="{ row }">
                  <el-tag :type="statusType(row.status_display)" size="small">
                    {{ row.status_display }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Scheduled">
                <template slot-scope="{ row }">{{ row.scheduled_start | localtime }}</template>
              </el-table-column>
              <el-table-column prop="total_questions" label="Questions" width="80" />
              <el-table-column prop="participant_count" label="Students" width="80" />
              <el-table-column label="Actions" width="200">
                <template slot-scope="{ row }">
                  <icon-btn name="Results" icon="trophy" @click.native="viewResults(row)" />
                  <icon-btn name="Start/Stop" icon="video-play" @click.native="toggleSession(row)" />
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- ════════════════════ TAB 2: CREATE VIVA ════════════════════ -->
        <el-tab-pane label="Schedule Viva" name="create">
          <el-card shadow="never">
            <div slot="header"><span>Schedule a New Viva Session</span></div>
            <el-form :model="form" label-width="200px" :rules="rules" ref="form">
              <el-form-item label="Session Title" prop="title">
                <el-input v-model="form.title" placeholder="e.g. DBMS Midterm Viva" />
              </el-form-item>
              <el-form-item label="Subject">
                <el-select v-model="form.subject_id" placeholder="DBMS">
                  <el-option v-for="s in subjects" :key="s.id"
                             :label="s.title" :value="s.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="Description">
                <el-input v-model="form.description" type="textarea" :rows="2"
                          placeholder="Optional description for students" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="Start Time" prop="scheduled_start">
                    <el-date-picker v-model="form.scheduled_start" type="datetime"
                                    placeholder="Pick start date" style="width: 100%"
                                    value-format="yyyy-MM-ddTHH:mm:ss" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="End Time" prop="scheduled_end">
                    <el-date-picker v-model="form.scheduled_end" type="datetime"
                                    placeholder="Pick end date" style="width: 100%"
                                    value-format="yyyy-MM-ddTHH:mm:ss" />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-divider>Question Configuration</el-divider>

              <el-form-item label="Total Questions" prop="total_questions">
                <el-input-number v-model="form.total_questions" :min="1" :max="20" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="Easy">
                    <el-input-number v-model="form.easy_questions" :min="0" :max="20" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="Medium">
                    <el-input-number v-model="form.medium_questions" :min="0" :max="20" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="Hard">
                    <el-input-number v-model="form.hard_questions" :min="0" :max="20" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-alert v-if="diffWarning" type="warning" show-icon :closable="false"
                        :title="`Difficulty distribution (${form.easy_questions}E + ${form.medium_questions}M + ${form.hard_questions}H = ${diffTotal}) must equal ${form.total_questions}`" />

              <el-form-item label="Time per Question (sec)">
                <el-input-number v-model="form.time_per_question" :min="60" :step="30" />
              </el-form-item>

              <el-divider>AI Model (Local)</el-divider>
              <el-alert type="info" show-icon :closable="false"
                        title="No APIs, no cloud. Runs entirely on your local LLM." />

              <el-form-item label="Model File">
                <el-input v-model="form.model_name" placeholder="llama-3.1-8b-instruct.Q4_K_M.gguf" />
              </el-form-item>
              <el-form-item label="Model Path (optional)">
                <el-input v-model="form.model_path" placeholder="/models/llama-3.1-8b-instruct.Q4_K_M.gguf" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="Temperature">
                    <el-input-number v-model="form.temperature" :min="0" :max="1" :step="0.1" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="Context Window">
                    <el-input-number v-model="form.n_ctx" :min="512" :max="32768" :step="512" />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="GPU Layers">
                    <el-input-number v-model="form.n_gpu_layers" :min="-1" :max="200" />
                    <span style="font-size: 12px; color: #999; margin-left: 8px">-1 = all</span>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-divider>Proctoring</el-divider>
              <el-form-item label="Require Proctoring">
                <el-switch v-model="form.require_proctoring" />
              </el-form-item>
              <el-form-item v-if="form.require_proctoring" label="Strict Mode">
                <el-switch v-model="form.proctoring_strict_mode" />
                <span style="font-size: 12px; color: #999; margin-left: 10px">Auto-flag on first violation</span>
              </el-form-item>

              <el-divider>Scoring</el-divider>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="Passing %">
                    <el-input-number v-model="form.passing_percentage" :min="0" :max="100" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="Max Retakes">
                    <el-input-number v-model="form.max_retakes" :min="0" :max="5" />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-form-item>
                <el-button type="primary" @click="createSession" :loading="creating">
                  Schedule Viva
                </el-button>
                <el-button @click="activeTab = 'dashboard'">Cancel</el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-tab-pane>

        <!-- ════════════════════ TAB 3: DOCUMENTS ════════════════════ -->
        <el-tab-pane label="Documents" name="docs">
          <el-card shadow="never">
            <div slot="header">
              <span>Reference Documents</span>
              <el-upload :action="uploadUrl" :data="{ subject_id: selectedSubjectId }"
                         :on-success="onUploadSuccess" :on-error="onUploadError"
                         :show-file-list="false" accept=".pdf,.docx,.txt,.pptx"
                         style="float: right">
                <el-button size="small" type="primary" icon="el-icon-upload2">Upload</el-button>
              </el-upload>
            </div>

            <el-alert type="info" show-icon :closable="false"
                      title="Upload PDFs, DOCX, PPTX, or TXT files. The AI will index them using LlamaIndex for question generation." />

            <el-table v-loading="docLoading" :data="documents" stripe style="width: 100%">
              <el-table-column prop="title" label="File Name" />
              <el-table-column prop="file_type" label="Type" width="80" />
              <el-table-column label="Size" width="100">
                <template slot-scope="{ row }">{{ (row.file_size / 1024).toFixed(1) }} KB</template>
              </el-table-column>
              <el-table-column label="Processed" width="100">
                <template slot-scope="{ row }">
                  <el-tag :type="row.is_processed ? 'success' : 'warning'" size="small">
                    {{ row.is_processed ? 'Yes' : 'Pending' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Uploaded" width="160">
                <template slot-scope="{ row }">{{ row.uploaded_at | localtime }}</template>
              </el-table-column>
            </el-table>

            <div style="margin-top: 16px">
              <el-button type="primary" @click="buildIndex" :loading="indexing">
                Build Document Index (for AI)
              </el-button>
              <span style="font-size: 12px; color: #999; margin-left: 12px">
                Creates a LlamaIndex vector store for RAG-based question generation
              </span>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- ════════════════════ TAB 4: RESULTS ════════════════════ -->
        <el-tab-pane label="Results" name="results">
          <el-card shadow="never">
            <div slot="header"><span>Results & Leaderboard</span></div>
            <el-select v-model="resultSessionId" placeholder="Select a session" style="margin-bottom: 16px">
              <el-option v-for="s in sessions" :key="s.id"
                         :label="s.title" :value="s.id" />
            </el-select>

            <div v-if="resultSessionId">
              <el-table v-loading="resultLoading" :data="leaderboard" stripe style="width: 100%">
                <el-table-column prop="rank" label="Rank" width="60" />
                <el-table-column prop="student_name" label="Student" />
                <el-table-column label="Score" width="120">
                  <template slot-scope="{ row }">
                    <span :style="{ color: row.passed ? '#67c23a' : '#f56c6c', fontWeight: 'bold' }">
                      {{ row.percentage }}%
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="Passed" width="80">
                  <template slot-scope="{ row }">
                    <el-tag :type="row.passed ? 'success' : 'danger'" size="small">
                      {{ row.passed ? 'Yes' : 'No' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="total_score" label="Total Score" width="100" />
                <el-table-column label="Flagged" width="80">
                  <template slot-scope="{ row }">
                    <el-tag v-if="row.flagged" type="danger" size="small">Flagged</el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- ════════════════════ TAB 5: VOICE ════════════════════ -->
        <el-tab-pane label="Voice Cloning" name="voice">
          <el-card shadow="never">
            <div slot="header"><span>Mentor Voice Cloning</span></div>

            <el-alert type="info" show-icon :closable="false" style="margin-bottom: 16px">
              <template slot="title">
                Train the AI to speak in YOUR voice. Record a 3-10 second sample (WAV or MP3).
                The AI mentor will use this voice to ask questions during vivas.
              </template>
            </el-alert>

            <el-steps :active="voiceStep" simple style="margin-bottom: 24px">
              <el-step title="Record Sample" icon="el-icon-microphone" />
              <el-step title="Upload to System" icon="el-icon-upload" />
              <el-step title="Voice Cloned!" icon="el-icon-success" />
            </el-steps>

            <div v-if="voiceStep === 0" style="text-align: center; padding: 40px">
              <i style="font-size: 64px; color: #409eff" class="el-icon-microphone" />
              <h3>Step 1: Record Your Voice</h3>
              <p style="color: #666; margin: 12px 0">
                Record yourself saying something like:<br>
                <em>"Hello! I'm your AI mentor for DBMS. Let's begin the viva."</em>
              </p>
              <p style="font-size: 13px; color: #999">
                Use any voice recorder app (phone, laptop, Audacity).<br>
                Keep it 3-10 seconds, clear audio, minimal background noise.
              </p>
              <el-button type="primary" @click="voiceStep = 1">
                I have my recording ready
              </el-button>
            </div>

            <div v-if="voiceStep === 1" style="padding: 20px">
              <h3>Step 2: Upload Your Voice Sample</h3>
              <el-upload :action="voiceUploadUrl"
                         :data="{ profile_id: voiceProfileId, is_primary: true }"
                         :on-success="onVoiceUploadSuccess"
                         :on-error="onVoiceUploadError"
                         accept=".wav,.mp3,.m4a"
                         :show-file-list="true">
                <el-button type="primary" icon="el-icon-upload">Upload Voice Sample</el-button>
                <div slot="tip" class="el-upload__tip">WAV or MP3, 3-10 seconds</div>
              </el-upload>
            </div>

            <div v-if="voiceStep === 2" style="text-align: center; padding: 40px">
              <i style="font-size: 64px; color: #67c23a" class="el-icon-success" />
              <h3>Voice Profile Ready!</h3>
              <p style="color: #666">
                The AI mentor will now use your cloned voice during viva sessions.
                Students will hear YOU asking the questions.
              </p>
              <p style="font-size: 13px; color: #999; margin-top: 8px">
                To update, just upload a new sample.
              </p>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </Panel>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'VivaAdmin',
  data() {
    return {
      activeTab: 'dashboard',
      loading: false,
      docLoading: false,
      resultLoading: false,
      creating: false,
      indexing: false,
      voiceStep: 0,
      voiceProfileId: null,

      // DBMS subject pre-seeded
      selectedSubjectId: null,
      subjects: [],

      sessions: [],
      documents: [],
      leaderboard: [],

      resultSessionId: null,

      stats: {},

      form: {
        subject_id: null,
        title: 'DBMS Viva',
        description: '',
        scheduled_start: null,
        scheduled_end: null,
        total_questions: 3,
        easy_questions: 1,
        medium_questions: 1,
        hard_questions: 1,
        time_per_question: 300,
        require_proctoring: true,
        proctoring_strict_mode: false,
        ai_provider: 'local_llama_cpp',
        model_name: '',
        model_path: '',
        temperature: 0.7,
        max_tokens: 2048,
        n_ctx: 4096,
        n_gpu_layers: -1,
        passing_percentage: 40,
        max_retakes: 1,
      },

      rules: {
        title: [{ required: true, message: 'Title is required' }],
        scheduled_start: [{ required: true, message: 'Start time is required' }],
        scheduled_end: [{ required: true, message: 'End time is required' }],
        total_questions: [{ required: true, message: 'Total questions required' }],
      }
    }
  },

  computed: {
    uploadUrl() {
      return '/api/viva/document/'
    },
    voiceUploadUrl() {
      return '/api/viva/voice_samples/'
    },
    diffTotal() {
      return this.form.easy_questions + this.form.medium_questions + this.form.hard_questions
    },
    diffWarning() {
      return this.diffTotal !== this.form.total_questions
    }
  },

  mounted() {
    this.loadAll()
  },

  methods: {
    statusType(status) {
      const map = { Active: 'success', Scheduled: 'primary', Completed: 'info', Draft: 'warning', Cancelled: 'danger' }
      return map[status] || 'info'
    },

    async loadAll() {
      this.loading = true
      await Promise.all([this.loadSubjects(), this.loadSessions(), this.loadStats()])
      this.loading = false
    },

    async loadSubjects() {
      try {
        const res = await api.vivaGetSubjects()
        if (res.data.error === null) {
          this.subjects = res.data.data || []
          if (this.subjects.length === 0) {
            await this.ensureDBMSSubject()
          } else {
            const dbms = this.subjects.find(s => s.title.toLowerCase() === 'dbms')
            if (dbms) { this.form.subject_id = dbms.id; this.selectedSubjectId = dbms.id }
            else { this.form.subject_id = this.subjects[0].id; this.selectedSubjectId = this.subjects[0].id }
            this.loadDocuments()
            this.loadVoiceProfile()
          }
        }
      } catch(e) { this.$message.error('Failed to load subjects') }
    },

    async ensureDBMSSubject() {
      try {
        const res = await api.vivaCreateSubject({ title: 'DBMS', description: 'Database Management Systems' })
        if (res.data.error === null) {
          this.subjects = [res.data.data]
          this.form.subject_id = res.data.data.id
          this.selectedSubjectId = res.data.data.id
          await api.vivaSaveVoiceProfile({
            subject_id: res.data.id,
            greeting_message: "Hello! I'm your AI mentor for DBMS. Let's begin the viva.",
            voice_tone: 'professional',
          })
          this.loadVoiceProfile()
        }
      } catch(e) { this.$message.error('Failed to create DBMS subject') }
    },

    async loadVoiceProfile() {
      if (!this.selectedSubjectId) return
      try {
        const res = await api.vivaGetVoiceProfile(this.selectedSubjectId)
        if (res.data.error === null && res.data.data) this.voiceProfileId = res.data.data.id
      } catch(e) { /* ignore */ }
    },

    async loadDocuments() {
      if (!this.selectedSubjectId) return
      this.docLoading = true
      try {
        const res = await api.vivaGetDocuments(this.selectedSubjectId)
        if (res.data.error === null) this.documents = res.data.data || []
      } catch(e) { /* ignore */ }
      this.docLoading = false
    },

    async loadSessions() {
      try {
        const res = await api.vivaGetSessions()
        if (res.data.error === null) this.sessions = res.data.data || []
      } catch(e) { /* ignore */ }
    },

    async loadStats() {
      try {
        const res = await api.vivaGetDashboard()
        if (res.data.error === null) this.stats = res.data.data || {}
      } catch(e) { /* ignore */ }
    },

    async createSession() {
      this.$refs.form.validate(async valid => {
        if (!valid || this.diffWarning) return
        this.creating = true
        try {
          const payload = { ...this.form }
          if (!payload.subject_id) {
            this.$message.error('Please select or create a subject first')
            this.creating = false
            return
          }
          const res = await api.vivaCreateSession(payload)
          if (res.data.error === null) {
            this.$message.success('Viva session scheduled!')
            this.activeTab = 'dashboard'
            this.loadSessions()
          } else {
            this.$message.error(res.data.data || 'Failed to create session')
          }
        } catch(e) { this.$message.error('Error creating session') }
        this.creating = false
      })
    },

    async toggleSession(row) {
      if (row.status_display === 'Active') {
        await api.vivaUpdateSessionStatus(row.id, 'completed')
        this.$message.success('Viva ended')
      } else if (row.status_display === 'Scheduled') {
        await api.vivaUpdateSessionStatus(row.id, 'active')
        this.$message.success('Viva activated!')
      } else {
        this.$message.info(`Cannot change status from "${row.status_display}"`)
      }
      this.loadSessions()
    },

    async viewResults(row) {
      this.resultSessionId = row.id
      this.activeTab = 'results'
      this.loadLeaderboard(row.id)
    },

    async loadLeaderboard(sessionId) {
      this.resultLoading = true
      try {
        const res = await api.vivaGetLeaderboard(sessionId)
        if (res.data.error === null) this.leaderboard = res.data.data || []
      } catch(e) { /* ignore */ }
      this.resultLoading = false
    },

    onUploadSuccess(res) {
      if (res.data.error === null) {
        this.$message.success('Document uploaded! Process it by building the index.')
        this.loadDocuments()
      }
    },
    onUploadError() { this.$message.error('Upload failed') },

    onVoiceUploadSuccess(res) {
      if (res.data.error === null) {
        this.voiceStep = 2
        this.$message.success('Voice sample uploaded! Voice cloning ready.')
      }
    },
    onVoiceUploadError() { this.$message.error('Voice upload failed') },

    async buildIndex() {
      this.indexing = true
      try {
        const res = await api.vivaBuildIndex({ subject_id: this.selectedSubjectId })
        if (res.data.error === null) {
          this.$message.success('Document index built! AI can now use documents for question generation.')
          this.loadDocuments()
        } else {
          this.$message.error(res.data.data || 'Index build failed')
        }
      } catch(e) { this.$message.error('Index build error') }
      this.indexing = false
    }
  }
}
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 12px 0;
}
.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}
</style>
