<template>
  <div class="auth-content">
    <div class="auth-header">
      <div class="auth-text-logo">NEXUSCODE</div>
      <h2>Create Account</h2>
      <p>Already have an account? <a @click.stop="switchMode('login')">Log in</a></p>
    </div>

    <Form ref="formRegister" :model="formRegister" :rules="ruleRegister" class="auth-form">
      <FormItem prop="username">
        <Input type="text" v-model="formRegister.username" placeholder="Username" size="large"
          @on-enter="handleRegister" class="dark-input">
        </Input>
      </FormItem>

      <FormItem prop="email">
        <Input v-model="formRegister.email" placeholder="Email Address" size="large" @on-enter="handleRegister"
          class="dark-input">
        </Input>
      </FormItem>

      <!-- Password Row -->
      <div class="form-row">
        <FormItem prop="password" class="half-width">
          <Input type="password" v-model="formRegister.password" placeholder="Password" size="large"
            @on-enter="handleRegister" class="dark-input">
          </Input>
        </FormItem>
        <FormItem prop="passwordAgain" class="half-width">
          <Input type="password" v-model="formRegister.passwordAgain" placeholder="Confirm" size="large"
            @on-enter="handleRegister" class="dark-input">
          </Input>
        </FormItem>
      </div>

      <FormItem prop="captcha">
        <div class="oj-captcha-flex">
          <Input v-model="formRegister.captcha" placeholder="Captcha" size="large" @on-enter="handleRegister"
            class="dark-input captcha-input">
          </Input>
          <div class="captcha-box">
            <Tooltip content="Click to refresh" placement="top">
              <img :src="captchaSrc" @click="getCaptchaSrc" class="captcha-img" />
            </Tooltip>
          </div>
        </div>
      </FormItem>

      <Button type="primary" @click="handleRegister" :loading="btnRegisterLoading" class="auth-btn" long>
        Register
      </Button>

      <div class="auth-term-text">
        By registering, you agree to our <a href="#">Terms</a> & <a href="#">Privacy Policy</a>.
      </div>
    </Form>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '@oj/api'
import { FormMixin } from '@oj/components/mixins'

export default {
  mixins: [FormMixin],
  mounted() {
    this.getCaptchaSrc()
  },
  data() {
    const CheckUsernameNotExist = (rule, value, callback) => {
      api.checkUsernameOrEmail(value, undefined).then(res => {
        if (res.data.data.username === true) {
          callback(new Error(this.$i18n.t('m.The_username_already_exists')))
        } else {
          callback()
        }
      }, _ => callback())
    }
    const CheckEmailNotExist = (rule, value, callback) => {
      api.checkUsernameOrEmail(undefined, value).then(res => {
        if (res.data.data.email === true) {
          callback(new Error(this.$i18n.t('m.The_email_already_exists')))
        } else {
          callback()
        }
      }, _ => callback())
    }
    const CheckPassword = (rule, value, callback) => {
      if (this.formRegister.password !== '') {
        // Validation check
        this.$refs.formRegister.validateField('passwordAgain')
      }
      callback()
    }

    const CheckAgainPassword = (rule, value, callback) => {
      if (value !== this.formRegister.password) {
        callback(new Error(this.$i18n.t('m.password_does_not_match')))
      }
      callback()
    }

    return {
      btnRegisterLoading: false,
      formRegister: {
        username: '',
        password: '',
        passwordAgain: '',
        email: '',
        captcha: ''
      },
      ruleRegister: {
        username: [
          { required: true, trigger: 'blur' },
          { validator: CheckUsernameNotExist, trigger: 'blur' }
        ],
        email: [
          { required: true, type: 'email', trigger: 'blur' },
          { validator: CheckEmailNotExist, trigger: 'blur' }
        ],
        password: [
          { required: true, trigger: 'blur', min: 6, max: 20 },
          { validator: CheckPassword, trigger: 'blur' }
        ],
        passwordAgain: [
          { required: true, validator: CheckAgainPassword, trigger: 'change' }
        ],
        captcha: [
          { required: true, trigger: 'blur', min: 1, max: 10 }
        ]
      }
    }
  },
  methods: {
    ...mapActions(['changeModalStatus', 'getProfile']),
    switchMode(mode) {
      this.changeModalStatus({
        mode,
        visible: true
      })
    },
    handleRegister() {
      this.validateForm('formRegister').then(valid => {
        let formData = Object.assign({}, this.formRegister)
        delete formData['passwordAgain']
        this.btnRegisterLoading = true
        api.register(formData).then(res => {
          this.$success(this.$i18n.t('m.Thanks_for_registering'))
          this.switchMode('login')
          this.btnRegisterLoading = false
        }, _ => {
          this.getCaptchaSrc()
          this.formRegister.captcha = ''
          this.btnRegisterLoading = false
        })
      })
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus'])
  }
}
</script>
