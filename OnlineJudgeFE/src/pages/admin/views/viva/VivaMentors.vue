<template>
  <div class="viva-mentors">
    <Panel title="Mentors">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="Mentors" name="list">
          <el-card shadow="never">
            <div slot="header">
              <span>Mentors & Voice Profiles</span>
              <el-button style="float: right" type="primary" size="small"
                         @click="activeTab = 'add'" icon="el-icon-plus">
                Add Mentor
              </el-button>
            </div>
            <el-table v-loading="loading" :data="mentors" stripe style="width: 100%">
              <el-table-column prop="mentor_name" label="Mentor Name" />
              <el-table-column prop="mentor_username" label="Username" />
              <el-table-column prop="subject_title" label="Subject">
                <template slot-scope="{ row }">
                  {{ row.subject_title || 'General' }}
                </template>
              </el-table-column>
              <el-table-column label="Voice Samples" width="120">
                <template slot-scope="{ row }">
                  <el-tag :type="row.sample_count > 0 ? 'success' : 'warning'" size="small">
                    {{ row.sample_count || 0 }} samples
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="voice_tone" label="Tone" width="120" />
              <el-table-column label="Actions" width="220">
                <template slot-scope="{ row }">
                  <icon-btn name="Upload Voice" icon="upload" @click.native="uploadVoice(row)" />
                  <icon-btn name="Delete" icon="trash" type="danger"
                            @click.native="deleteMentor(row)" />
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="Add Mentor" name="add">
          <el-card shadow="never">
            <div slot="header"><span>Add a New Mentor</span></div>
            <el-form :model="form" label-width="200px" ref="mentorForm">
              <el-form-item label="Mentor Name" prop="mentor_name">
                <el-input v-model="form.mentor_name" placeholder="e.g. Dr. Anant Pandey" />
              </el-form-item>
              <el-form-item label="Subject (optional)">
                <el-select v-model="form.subject_id" placeholder="No subject (General)" clearable>
                  <el-option v-for="s in subjects" :key="s.id"
                             :label="s.title" :value="s.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="Greeting Message">
                <el-input v-model="form.greeting_message" type="textarea" :rows="2"
                          placeholder="Hello! I'm your AI mentor for this viva." />
              </el-form-item>
              <el-form-item label="Voice Tone">
                <el-select v-model="form.voice_tone">
                  <el-option label="Professional" value="professional" />
                  <el-option label="Encouraging" value="encouraging" />
                  <el-option label="Strict" value="strict" />
                  <el-option label="Friendly" value="friendly" />
                </el-select>
              </el-form-item>
              <el-form-item label="Speaking Style">
                <el-input v-model="form.speaking_style" type="textarea" :rows="1"
                          placeholder='e.g. "Like a professor with 20 years of experience"' />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="addMentor" :loading="saving">
                  Add Mentor
                </el-button>
                <el-button @click="activeTab = 'list'">Cancel</el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="Upload Voice" name="voice" v-if="selectedMentor">
          <el-card shadow="never">
            <div slot="header">
              <span>Upload Voice Sample for {{ selectedMentor.mentor_name || selectedMentor.mentor_username }}</span>
            </div>
            <el-steps :active="voiceStep" simple style="margin-bottom: 24px">
              <el-step title="Select File" icon="el-icon-document" />
              <el-step title="Upload" icon="el-icon-upload" />
              <el-step title="Ready!" icon="el-icon-success" />
            </el-steps>
            <div v-if="voiceStep === 0" style="padding: 20px">
              <el-upload :action="voiceUploadUrl"
                         :data="voiceUploadData"
                         :on-success="onVoiceUploadSuccess"
                         :on-error="onVoiceUploadError"
                         accept=".wav,.mp3,.m4a,.ogg,.flac"
                         :show-file-list="true"
                         name="audio_file"
                         ref="voiceUpload">
                <el-button type="primary" icon="el-icon-upload">Upload Voice Sample</el-button>
                <div slot="tip" class="el-upload__tip">WAV, MP3, M4A, OGG, or FLAC - 3-10 seconds recommended</div>
              </el-upload>
            </div>
            <div v-if="voiceStep === 1" style="text-align: center; padding: 40px">
              <i style="font-size: 64px; color: #409eff" class="el-icon-loading" />
              <h3>Uploading...</h3>
            </div>
            <div v-if="voiceStep === 2" style="text-align: center; padding: 40px">
              <i style="font-size: 64px; color: #67c23a" class="el-icon-success" />
              <h3>Voice Sample Uploaded!</h3>
              <p style="color: #666">The AI mentor will use this voice during viva sessions.</p>
              <el-button style="margin-top: 16px" @click="backToList">Back to Mentors</el-button>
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
  name: 'VivaMentors',
  data() {
    return {
      activeTab: 'list',
      loading: false,
      saving: false,
      voiceStep: 0,
      mentors: [],
      subjects: [],
      selectedMentor: null,
      form: {
        mentor_name: '',
        subject_id: null,
        greeting_message: "Hello! I'm your AI mentor for this viva.",
        voice_tone: 'professional',
        speaking_style: '',
      },
    }
  },
  computed: {
    voiceUploadUrl() {
      return '/api/viva/voice_samples/'
    },
    voiceUploadData() {
      if (!this.selectedMentor) return {}
      return { profile_id: this.selectedMentor.id, is_primary: true }
    },
  },
  mounted() {
    this.loadAll()
  },
  methods: {
    async loadAll() {
      this.loading = true
      await Promise.all([this.loadMentors(), this.loadSubjects()])
      this.loading = false
    },
    async loadMentors() {
      try {
        const res = await api.vivaGetMentors()
        if (res.data.error === null) this.mentors = res.data.data || []
      } catch(e) { /* ignore */ }
    },
    async loadSubjects() {
      try {
        const res = await api.vivaGetSubjects()
        if (res.data.error === null) {
          this.subjects = res.data.data || []
          if (this.subjects.length === 0) await this.ensureDBMSSubject()
        }
      } catch(e) { /* ignore */ }
    },
    async ensureDBMSSubject() {
      try {
        const res = await api.vivaCreateSubject({ title: 'DBMS', description: 'Database Management Systems' })
        if (res.data.error === null) this.subjects = [res.data.data]
      } catch(e) { /* ignore */ }
    },
    async addMentor() {
      this.saving = true
      try {
        const data = { ...this.form }
        if (!data.subject_id) delete data.subject_id
        const res = await api.vivaSaveVoiceProfile(data)
        if (res.data.error === null) {
          this.$message.success('Mentor added successfully!')
          this.activeTab = 'list'
          this.form = { mentor_name: '', subject_id: null, greeting_message: "Hello! I'm your AI mentor for this viva.", voice_tone: 'professional', speaking_style: '' }
          this.loadMentors()
        } else {
          this.$message.error(res.data.data || 'Failed to add mentor')
        }
      } catch(e) {
        const msg = e?.response?.data?.data || e?.data?.data || e?.data || e?.message || 'Error adding mentor'
        this.$message.error(msg)
      }
      this.saving = false
    },
    uploadVoice(mentor) {
      this.selectedMentor = mentor
      this.voiceStep = 0
      this.activeTab = 'voice'
    },
    onVoiceUploadSuccess(res) {
      if (res.error === null) {
        this.voiceStep = 2
        this.$message.success('Voice sample uploaded!')
        this.loadMentors()
      } else {
        this.$message.error(res.data || 'Upload failed')
        this.voiceStep = 0
      }
    },
    onVoiceUploadError() {
      this.$message.error('Voice upload failed')
      this.voiceStep = 0
    },
    backToList() {
      this.selectedMentor = null
      this.voiceStep = 0
      this.activeTab = 'list'
    },
    deleteMentor(row) {
      this.$confirm(
        `Delete mentor "${row.mentor_name || row.mentor_username}"? Voice samples will also be removed.`,
        'Confirm Delete',
        { confirmButtonText: 'Delete', cancelButtonText: 'Cancel', type: 'warning' }
      ).then(async () => {
        try {
          const res = await api.vivaDeleteVoiceProfile(row.id)
          if (res.data.error === null) {
            this.$message.success('Mentor deleted')
            this.loadMentors()
          } else {
            this.$message.error(res.data.data || 'Failed to delete mentor')
          }
        } catch (e) {
          const msg = e?.response?.data?.data || e?.data?.data || e?.data || e?.message || 'Error deleting mentor'
          this.$message.error(msg)
        }
      }).catch(() => {})
    },
  },
}
</script>

<style scoped>
</style>
