<template>
  <div class="viva-subject-manager">
    <Card>
      <h1 slot="title">Manage Subjects</h1>

      <div class="create-section">
        <Input v-model="newSubject.title" placeholder="Subject title"
               style="width: 300px; margin-right: 8px" />
        <Input v-model="newSubject.description" placeholder="Description (optional)"
               style="width: 400px; margin-right: 8px" />
        <Button type="primary" @click="addSubject" :loading="adding">
          Add Subject
        </Button>
      </div>

      <Table :data="subjects" :columns="columns" border stripe>
        <template slot-scope="{ row }" slot="action">
          <ButtonGroup>
            <Button size="small" @click="uploadDocuments(row)">Upload Docs</Button>
            <Button size="small" @click="setupVoice(row)">Voice Profile</Button>
            <Button size="small" @click="createSession(row)">New Session</Button>
          </ButtonGroup>
        </template>
      </Table>
    </Card>

    <!-- Document Upload Modal -->
    <Modal v-model="showDocModal" :title="`Upload Documents - ${selectedSubject?.title}`" width="600">
      <Upload :action="uploadUrl" :data="{ subject_id: selectedSubject?.id }"
              :on-success="onUploadSuccess" :on-error="onUploadError"
              :show-upload-list="true" multiple>
        <Button icon="ios-cloud-upload">Upload PDF, DOCX, TXT files</Button>
      </Upload>
      <div slot="footer">
        <Button @click="showDocModal = false">Close</Button>
      </div>
    </Modal>

    <!-- Voice Profile Modal -->
    <Modal v-model="showVoiceModal" :title="`Voice Profile - ${selectedSubject?.title}`" width="500">
      <Form :model="voiceForm" :label-width="140">
        <FormItem label="Greeting Message">
          <Input v-model="voiceForm.greeting_message" type="textarea" :rows="3" />
        </FormItem>
        <FormItem label="Voice Tone">
          <Select v-model="voiceForm.voice_tone">
            <Option value="professional">Professional</Option>
            <Option value="encouraging">Encouraging</Option>
            <Option value="strict">Strict</Option>
            <Option value="friendly">Friendly</Option>
          </Select>
        </FormItem>
        <FormItem label="Speaking Style">
          <Input v-model="voiceForm.speaking_style" type="textarea" :rows="2"
                 placeholder="e.g. Like a professor with 20 years of experience" />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="saveVoiceProfile" :loading="savingVoice">Save</Button>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import vivaApi from '@/api/viva'

export default {
  name: 'VivaSubjectManager',
  data () {
    return {
      adding: false,
      savingVoice: false,
      showDocModal: false,
      showVoiceModal: false,
      selectedSubject: null,
      newSubject: { title: '', description: '' },
      voiceForm: {
        greeting_message: 'Hello! I\'m your AI mentor for this viva.',
        voice_tone: 'professional',
        speaking_style: ''
      },
      columns: [
        { title: 'Title', key: 'title', sortable: true },
        { title: 'Documents', key: 'document_count' },
        { title: 'Sessions', key: 'session_count' },
        { title: 'Created', key: 'created_at', render: (h, p) => h('span', this.$moment(p.row.created_at).format('MMM D, YYYY')) },
        { title: 'Actions', slot: 'action', width: 280 }
      ]
    }
  },
  computed: {
    ...mapState('viva', ['subjects']),
    uploadUrl () {
      return '/api/viva/document/'
    }
  },
  mounted () {
    this.fetchSubjects()
  },
  methods: {
    ...mapActions('viva', ['fetchSubjects', 'createSubject']),
    async addSubject () {
      if (!this.newSubject.title.trim()) return
      this.adding = true
      await this.createSubject({ ...this.newSubject })
      this.newSubject = { title: '', description: '' }
      this.adding = false
    },
    uploadDocuments (subject) {
      this.selectedSubject = subject
      this.showDocModal = true
    },
    async setupVoice (subject) {
      this.selectedSubject = subject
      const res = await vivaApi.getVoiceProfile(subject.id)
      if (res.error === null && res.data) {
        this.voiceForm = { ...res.data }
      } else {
        this.voiceForm = {
          subject_id: subject.id,
          greeting_message: 'Hello! I\'m your AI mentor for this viva.',
          voice_tone: 'professional',
          speaking_style: ''
        }
      }
      this.showVoiceModal = true
    },
    async saveVoiceProfile () {
      this.savingVoice = true
      const res = await vivaApi.saveVoiceProfile({
        ...this.voiceForm,
        subject_id: this.selectedSubject.id
      })
      if (res.error === null) {
        this.$Message.success('Voice profile saved')
        this.showVoiceModal = false
      } else {
        this.$Message.error(res.data || 'Failed to save')
      }
      this.savingVoice = false
    },
    createSession (subject) {
      this.$router.push({ path: '/viva/create', query: { subject_id: subject.id } })
    },
    onUploadSuccess (res) {
      if (res.error === null) {
        this.$Message.success('Document uploaded')
      }
    },
    onUploadError (err) {
      this.$Message.error('Upload failed')
    }
  }
}
</script>

<style scoped>
.create-section {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}
</style>
