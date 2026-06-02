<template>
  <div class="viva-create">
    <Panel title="Create Viva">
      <el-card shadow="never">
        <div slot="header"><span>Schedule a New Viva Session</span></div>
        <el-form :model="form" label-width="200px" :rules="rules" ref="form">
          <el-form-item label="Session Title" prop="title">
            <el-input v-model="form.title" placeholder="e.g. DBMS Midterm Viva" />
          </el-form-item>
          <el-form-item label="Subject">
            <el-select v-model="form.subject_id" placeholder="DBMS" @change="onSubjectChange">
              <el-option v-for="s in subjects" :key="s.id"
                         :label="s.title" :value="s.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="Viva Mentor">
            <el-select v-model="form.voice_profile_id" placeholder="Choose mentor voice" clearable>
              <el-option v-for="m in mentors" :key="m.id"
                         :label="m.mentor_name || m.mentor_username" :value="m.id">
                <span>{{ m.mentor_name || m.mentor_username }}</span>
                <span v-if="m.sample_count > 0" style="float: right; color: #67c23a; font-size: 12px">
                  <i class="el-icon-success" /> Voice Ready
                </span>
                <span v-else style="float: right; color: #e6a23c; font-size: 12px">
                  <i class="el-icon-warning" /> No Voice
                </span>
              </el-option>
            </el-select>
            <span style="font-size: 12px; color: #999; margin-left: 8px">
              Select a mentor whose cloned voice the AI will use
            </span>
          </el-form-item>
          <el-form-item label="Description">
            <el-input v-model="form.description" type="textarea" :rows="2"
                      placeholder="Optional description for students" />
          </el-form-item>
          <el-row :gutter="20">
            <el-col :span="12">
                  <el-form-item label="Start Time" prop="scheduled_start">
                    <el-date-picker v-model="form.scheduled_start" type="datetime"
                                    placeholder="Pick start date" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="End Time" prop="scheduled_end">
                    <el-date-picker v-model="form.scheduled_end" type="datetime"
                                    placeholder="Pick end date" style="width: 100%" />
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

          <el-divider>AI Model</el-divider>

          <el-form-item label="AI Provider">
            <el-select v-model="form.ai_provider">
              <el-option label="Groq API (Llama 4 Scout 17B) — Recommended" value="groq" />
              <el-option label="llama-cpp-python (GGUF, local)" value="local_llama_cpp" />
              <el-option label="HuggingFace Transformers (local)" value="local_hf" />
            </el-select>
            <span style="font-size: 12px; color: #999; margin-left: 8px">
              {{ form.ai_provider === 'groq' ? 'No local model needed — uses Groq\'s hosted API' : 'Runs entirely on your local machine' }}
            </span>
          </el-form-item>

          <template v-if="form.ai_provider === 'groq'">
            <el-alert type="success" show-icon :closable="false"
                      title="Groq API — No local model needed. Uses Llama 4 Scout 17B via Groq's fast inference API." />
            <el-form-item label="Model Name">
              <el-input v-model="form.model_name" placeholder="meta-llama/llama-4-scout-17b-16e-instruct" />
            </el-form-item>
            <el-form-item label="Temperature">
              <el-input-number v-model="form.temperature" :min="0" :max="1" :step="0.1" />
            </el-form-item>
          </template>

          <template v-else>
            <el-alert type="info" show-icon :closable="false"
                      title="Runs entirely on your local LLM — no APIs, no cloud." />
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
          </template>

          <el-divider>Reference Documents</el-divider>

          <el-form-item label="Upload Documents">
            <el-upload ref="upload" :action="uploadUrl" :data="uploadData"
                       :on-success="onUploadSuccess" :on-error="onUploadError"
                       :show-file-list="false" accept=".pdf,.docx,.txt,.pptx"
                       multiple :before-upload="beforeUpload">
              <el-button size="small" type="primary" icon="el-icon-upload2">Select Files</el-button>
              <span style="font-size: 12px; color: #999; margin-left: 8px">
                PDF, DOCX, TXT, PPTX — select multiple files at once
              </span>
            </el-upload>
            <span v-if="uploadingCount > 0" style="margin-left: 12px; color: #409eff">
              <i class="el-icon-loading" /> Uploading {{ uploadingCount }} file(s)...
            </span>
          </el-form-item>

          <el-table v-loading="docLoading" :data="documents" stripe style="width: 100%">
            <el-table-column prop="title" label="File Name" />
            <el-table-column prop="file_type" label="Type" width="80" />
            <el-table-column label="Size" width="100">
              <template slot-scope="{ row }">{{ (row.file_size / 1024).toFixed(1) }} KB</template>
            </el-table-column>
            <el-table-column label="Status" width="100">
              <template slot-scope="{ row }">
                <el-tag :type="row.is_processed ? 'success' : 'warning'" size="small">
                  {{ row.is_processed ? 'Ready' : 'Processing' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Uploaded" width="160">
              <template slot-scope="{ row }">{{ row.uploaded_at | localtime }}</template>
            </el-table-column>
            <el-table-column label="Actions" width="80">
              <template slot-scope="{ row }">
                <icon-btn icon="trash" name="Delete" type="danger" @click.native="deleteDocument(row)" />
              </template>
            </el-table-column>
          </el-table>

          <div style="margin-top: 8px">
            <el-button type="primary" @click="buildIndex" :loading="indexing" :disabled="documents.length === 0">
              Build Document Index
            </el-button>
            <span style="font-size: 12px; color: #999; margin-left: 12px">
              Creates a vector index for AI question generation from uploaded docs
            </span>
          </div>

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
              {{ editing ? 'Update Viva' : 'Schedule Viva' }}
            </el-button>
            <el-button @click="$router.push('/viva')">Cancel</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </Panel>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'VivaCreate',
  data() {
    return {
      editing: false,
      editingId: null,
      uploadingCount: 0,
      selectedSubjectId: null,
      subjects: [],
      mentors: [],
      documents: [],
      uploadedDocIds: [],
      form: {
        subject_id: null,
        voice_profile_id: null,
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
        ai_provider: 'groq',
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
    uploadData() {
      return { subject_id: this.selectedSubjectId }
    },
    diffTotal() {
      return this.form.easy_questions + this.form.medium_questions + this.form.hard_questions
    },
    diffWarning() {
      return this.diffTotal !== this.form.total_questions
    }
  },
  mounted() {
    const editId = this.$route.query.edit
    if (editId) {
      this.editing = true
      this.editingId = Number(editId)
    }
    this.loadAll()
  },
  methods: {
    async loadAll() {
      await Promise.all([this.loadSubjects(), this.loadMentors()])
      if (this.editingId) {
        const res = await api.vivaGetSession(this.editingId)
        if (res.data.error === null) {
          const s = res.data.data
          Object.assign(this.form, {
            subject_id: s.subject,
            voice_profile_id: s.voice_profile,
            title: s.title,
            description: s.description,
            scheduled_start: new Date(s.scheduled_start),
            scheduled_end: new Date(s.scheduled_end),
            total_questions: s.total_questions,
            easy_questions: s.easy_questions,
            medium_questions: s.medium_questions,
            hard_questions: s.hard_questions,
            time_per_question: s.time_per_question,
            require_proctoring: s.require_proctoring,
            proctoring_strict_mode: s.proctoring_strict_mode,
            ai_provider: s.ai_provider,
            model_name: s.model_name,
            model_path: s.model_path,
            temperature: s.temperature,
            max_tokens: s.max_tokens,
            n_ctx: s.n_ctx,
            n_gpu_layers: s.n_gpu_layers,
            passing_percentage: s.passing_percentage,
            max_retakes: s.max_retakes,
          })
          this.selectedSubjectId = s.subject
          this.loadDocuments()
        }
      }
    },
    async loadSubjects() {
      try {
        const res = await api.vivaGetSubjects()
        if (res.data.error === null) {
          this.subjects = res.data.data || []
          if (this.subjects.length > 0) {
            this.form.subject_id = this.subjects[0].id
            this.selectedSubjectId = this.subjects[0].id
            this.loadDocuments()
          } else {
            await this.ensureDBMSSubject()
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
          this.loadDocuments()
        }
      } catch(e) { this.$message.error('Failed to create DBMS subject') }
    },
    async loadMentors() {
      try {
        const res = await api.vivaGetMentors()
        if (res.data.error === null) this.mentors = res.data.data || []
      } catch(e) { /* ignore */ }
    },
    onSubjectChange(val) {
      this.selectedSubjectId = val
      this.loadDocuments()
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
    onUploadSuccess(res, file, fileList) {
      this.uploadingCount = Math.max(0, this.uploadingCount - 1)
      if (res.error === null) {
        this.uploadedDocIds.push(res.data.id)
        this.loadDocuments()
      } else {
        this.$message.error(res.data || 'Upload failed')
      }
    },
    beforeUpload() {
      this.uploadingCount++
      return true
    },
    onUploadError(err, file) {
      this.uploadingCount = Math.max(0, this.uploadingCount - 1)
      this.$message.error(`Failed to upload ${file.name}`)
    },
    async deleteDocument(row) {
      try {
        const res = await api.vivaDeleteDocument(row.id)
        if (res.data.error === null) {
          this.$message.success('Document deleted')
          this.loadDocuments()
        } else {
          this.$message.error(res.data.data || 'Delete failed')
        }
      } catch(e) {
        const msg = e?.response?.data?.data || e?.data?.data || e?.data || e?.message || 'Error deleting document'
        this.$message.error(msg)
      }
    },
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
    },
    async createSession() {
      this.$refs.form.validate(async valid => {
        if (!valid || this.diffWarning) return
        this.creating = true
        try {
          const payload = { ...this.form, document_ids: this.uploadedDocIds }
          if (!payload.subject_id) {
            this.$message.error('Please select a subject first')
            this.creating = false
            return
          }
          let res
          if (this.editingId) {
            res = await api.vivaUpdateSession({ id: this.editingId, ...payload })
          } else {
            res = await api.vivaCreateSession(payload)
          }
          if (res.data.error === null) {
            this.$message.success(this.editingId ? 'Viva session updated!' : 'Viva session scheduled!')
            this.$router.push('/viva')
          } else {
            this.$message.error(res.data.data || 'Failed to save session')
          }
        } catch(e) { this.$message.error('Error saving session') }
        this.creating = false
      })
    },
  }
}
</script>

<style scoped>
</style>
