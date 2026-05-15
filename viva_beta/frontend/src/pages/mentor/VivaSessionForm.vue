<template>
  <div class="viva-session-form">
    <Card>
      <h1 slot="title">{{ isEdit ? 'Edit Viva Session' : 'Schedule New Viva Session' }}</h1>

      <Form ref="form" :model="form" :rules="rules" :label-width="180">
        <Divider>Basic Info</Divider>
        
        <FormItem label="Subject" prop="subject_id">
          <Select v-model="form.subject_id" filterable>
            <Option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.title }}</Option>
          </Select>
        </FormItem>

        <FormItem label="Session Title" prop="title">
          <Input v-model="form.title" placeholder="e.g. Midterm DSA Viva" />
        </FormItem>

        <FormItem label="Description">
          <Input v-model="form.description" type="textarea" :rows="3"
                 placeholder="Optional description for students" />
        </FormItem>

        <FormItem label="Schedule" prop="scheduled_start">
          <Row :gutter="10">
            <Col :span="12">
              <DatePicker v-model="form.scheduled_start" type="datetime"
                          placeholder="Start Time" format="yyyy-MM-dd HH:mm"
                          style="width: 100%"></DatePicker>
            </Col>
            <Col :span="12">
              <DatePicker v-model="form.scheduled_end" type="datetime"
                          placeholder="End Time" format="yyyy-MM-dd HH:mm"
                          style="width: 100%"></DatePicker>
            </Col>
          </Row>
        </FormItem>

        <FormItem label="Target Batches">
          <Select v-model="form.target_batches" multiple filterable>
            <Option v-for="b in batches" :key="b.id" :value="b.id">{{ b.name }}</Option>
          </Select>
        </FormItem>

        <Divider>Question Configuration</Divider>

        <FormItem label="Total Questions" prop="total_questions">
          <InputNumber v-model="form.total_questions" :min="1" :max="20" />
        </FormItem>

        <Row :gutter="20">
          <Col :span="8">
            <FormItem label="Easy">
              <InputNumber v-model="form.easy_questions" :min="0" :max="20" />
            </FormItem>
          </Col>
          <Col :span="8">
            <FormItem label="Medium">
              <InputNumber v-model="form.medium_questions" :min="0" :max="20" />
            </FormItem>
          </Col>
          <Col :span="8">
            <FormItem label="Hard">
              <InputNumber v-model="form.hard_questions" :min="0" :max="20" />
            </FormItem>
          </Col>
        </Row>

        <Alert v-if="difficultyWarning" type="warning" show-icon>
          Difficulty distribution ({{ form.easy_questions }}E + {{ form.medium_questions }}M + {{ form.hard_questions }}H = {{ totalDifficulty }}) must equal {{ form.total_questions }}
        </Alert>

        <FormItem label="Time per Question (sec)">
          <InputNumber v-model="form.time_per_question" :min="60" :step="30" />
        </FormItem>

        <Divider>AI Model Configuration</Divider>

        <Alert type="info" show-icon>
          Everything runs locally — no APIs, no servers, no internet needed.
          The LLM is loaded directly inside the Python process.
        </Alert>

        <FormItem label="Provider">
          <RadioGroup v-model="form.ai_provider">
            <Radio label="local_llama_cpp">llama-cpp-python (GGUF, fastest)</Radio>
            <Radio label="local_hf">HuggingFace Transformers</Radio>
          </RadioGroup>
        </FormItem>

        <FormItem label="Model File / Name">
          <Input v-model="form.model_name" placeholder="llama-3.1-8b-instruct.Q4_K_M.gguf" />
          <span class="help-text">GGUF filename (in models dir) or HF model name</span>
        </FormItem>

        <FormItem label="Model Path (optional)">
          <Input v-model="form.model_path" placeholder="/models/llama-3.1-8b-instruct.Q4_K_M.gguf" />
          <span class="help-text">Full path — overrides model name above</span>
        </FormItem>

        <FormItem label="Temperature">
          <Slider v-model="form.temperature" :min="0" :max="1" :step="0.1" show-input />
        </FormItem>

        <FormItem label="Context Window">
          <InputNumber v-model="form.n_ctx" :min="512" :max="32768" :step="512" />
        </FormItem>

        <FormItem label="GPU Layers">
          <InputNumber v-model="form.n_gpu_layers" :min="-1" :max="200" />
          <span class="help-text">-1 = all layers on GPU, 0 = CPU only</span>
        </FormItem>

        <Divider>Proctoring & Security</Divider>

        <FormItem label="Require Proctoring">
          <i-switch v-model="form.require_proctoring" />
        </FormItem>

        <FormItem v-if="form.require_proctoring" label="Strict Mode">
          <i-switch v-model="form.proctoring_strict_mode" />
          <span class="help-text">Auto-flag on first violation</span>
        </FormItem>

        <Divider>Scoring</Divider>

        <FormItem label="Passing %">
          <InputNumber v-model="form.passing_percentage" :min="0" :max="100" />
        </FormItem>

        <FormItem label="Max Retakes">
          <InputNumber v-model="form.max_retakes" :min="0" :max="5" />
        </FormItem>

        <FormItem>
          <Button type="primary" @click="submitForm" :loading="submitting">
            {{ isEdit ? 'Update Session' : 'Create Session' }}
          </Button>
          <Button style="margin-left: 10px" @click="$router.back()">Cancel</Button>
        </FormItem>
      </Form>
    </Card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'VivaSessionForm',
  data () {
    return {
      isEdit: false,
      submitting: false,
      batches: [],
      form: {
        subject_id: null,
        title: '',
        description: '',
        scheduled_start: null,
        scheduled_end: null,
        target_batches: [],
        total_questions: 3,
        easy_questions: 1,
        medium_questions: 1,
        hard_questions: 1,
        time_per_question: 300,
        ai_provider: 'local_llama_cpp',
        model_name: '',
        model_path: '',
        temperature: 0.7,
        max_tokens: 2048,
        n_ctx: 4096,
        n_gpu_layers: -1,
        require_proctoring: true,
        proctoring_strict_mode: false,
        passing_percentage: 40.0,
        max_retakes: 1
      },
      rules: {
        subject_id: [{ required: true, type: 'number', message: 'Select a subject' }],
        title: [{ required: true, message: 'Session title is required' }],
        scheduled_start: [{ required: true, type: 'date', message: 'Select start time' }],
        scheduled_end: [{ required: true, type: 'date', message: 'Select end time' }],
        total_questions: [{ required: true, type: 'number', message: 'Set total questions' }]
      }
    }
  },
  computed: {
    ...mapState('viva', ['subjects']),
    totalDifficulty () {
      return this.form.easy_questions + this.form.medium_questions + this.form.hard_questions
    },
    difficultyWarning () {
      return this.totalDifficulty !== this.form.total_questions
    }
  },
  mounted () {
    this.fetchSubjects()
    this.loadBatches()
    if (this.$route.params.id) {
      this.isEdit = true
      this.loadSession(this.$route.params.id)
    }
  },
  methods: {
    ...mapActions('viva', ['createSession']),
    async loadBatches () {
      try {
        const res = await ajax.get('/api/admin/batch/')
        if (res.error === null) this.batches = res.data
      } catch (e) { /* ignore */ }
    },
    async loadSession (id) {
      const res = await vivaApi.getSession(id)
      if (res.error === null) {
        const s = res.data
        this.form = {
          subject_id: s.subject,
          title: s.title,
          description: s.description || '',
          scheduled_start: new Date(s.scheduled_start),
          scheduled_end: new Date(s.scheduled_end),
          target_batches: s.target_batches || [],
          total_questions: s.total_questions,
          easy_questions: s.easy_questions,
          medium_questions: s.medium_questions,
          hard_questions: s.hard_questions,
          time_per_question: s.time_per_question,
          ai_provider: s.ai_provider,
          model_name: s.model_name || '',
          model_path: s.model_path || '',
          temperature: s.temperature,
          max_tokens: s.max_tokens,
          require_proctoring: s.require_proctoring,
          proctoring_strict_mode: s.proctoring_strict_mode,
          passing_percentage: s.passing_percentage,
          max_retakes: s.max_retakes
        }
      }
    },
    async submitForm () {
      this.$refs.form.validate(async (valid) => {
        if (!valid || this.difficultyWarning) return
        this.submitting = true
        try {
          const payload = {
            ...this.form,
            scheduled_start: this.form.scheduled_start.toISOString(),
            scheduled_end: this.form.scheduled_end.toISOString()
          }
          const res = await this.createSession(payload)
          if (res.error === null) {
            this.$Message.success('Viva session created!')
            this.$router.push('/viva')
          } else {
            this.$Message.error(res.data || 'Failed to create session')
          }
        } catch (e) {
          this.$Message.error('An error occurred')
        }
        this.submitting = false
      })
    }
  }
}
</script>

<style scoped>
.help-text {
  margin-left: 10px;
  color: #999;
  font-size: 12px;
}
</style>
