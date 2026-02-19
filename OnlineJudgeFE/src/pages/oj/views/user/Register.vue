<template>
  <div class="auth-content">
    <div class="auth-header">
      <div class="auth-text-logo">NEXUSCODE</div>
      <h2>Create Account</h2>
      <p>Already have an account? <a @click.stop="switchMode('login')">Log in</a></p>
    </div>

    <Form ref="formRegister" :model="formRegister" :rules="ruleRegister" class="auth-form">
      <FormItem prop="real_name">
        <Input type="text" v-model="formRegister.real_name" placeholder="Real Name" size="large"
          @on-enter="handleRegister" class="dark-input">
        </Input>
      </FormItem>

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

      <!-- <div class="auth-divider">
        <div class="line"></div>
        <span>OR</span>
        <div class="line"></div>
      </div>

      <div class="social-login-container">
        <button type="button" class="social-btn github" @click="socialLogin('github')" title="Continue with GitHub">
          <svg viewBox="0 0 24 24" class="social-icon">
            <path fill="currentColor"
              d="M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.43.372.823 1.102.823 2.222 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </button>
        <button type="button" class="social-btn google" @click="socialLogin('google')" title="Continue with Google">
          <svg viewBox="0 0 24 24" class="social-icon">
            <path fill="currentColor"
              d="M12.48 10.92v3.28h7.84c-.24 1.84-.908 3.152-1.928 4.172-1.224 1.224-3.12 2.556-6.648 2.556-5.388 0-9.708-4.368-9.708-9.756s4.32-9.756 9.708-9.756c2.892 0 5.124 1.14 6.9 2.82l2.316-2.316C18.66 1.74 15.84 0 12.24 0 5.508 0 0 5.508 0 12.24s5.508 12.24 12.24 12.24c3.636 0 6.384-1.2 8.52-3.432 2.196-2.196 2.892-5.292 2.892-7.788 0-.756-.06-1.464-.18-2.124H12.48z" />
          </svg>
        </button>
      </div> -->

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
        real_name: '',
        username: '',
        password: '',
        passwordAgain: '',
        email: '',
        captcha: ''
      },
      ruleRegister: {
        real_name: [
          { required: true, trigger: 'blur' },
          { max: 32, trigger: 'blur' }
        ],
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
    },
    socialLogin(provider) {
      window.location.href = `http://localhost:8000/accounts/${provider}/login/?process=login`
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus'])
  }
}
</script>

<style lang="less" scoped>
@import "../../../../styles/theme.less";

.auth-content {
  color: white;

  .auth-header {
    text-align: center;
    margin-bottom: 24px;

    .auth-text-logo {
      font-family: "Inter", sans-serif;
      font-weight: 800;
      letter-spacing: 4px;
      font-size: 14px;
      color: @nexus-primary;
      margin-bottom: 12px;
      text-shadow: 0 0 15px rgba(74, 222, 128, 0.4);
    }

    h2 {
      font-family: "Playfair Display", serif;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
      background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    p {
      color: rgba(255, 255, 255, 0.5);
      font-size: 14px;
      animation: fadeInUp 0.5s ease-out 0.2s both;

      a {
        color: @nexus-primary;
        font-weight: 600;
        margin-left: 4px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          text-shadow: 0 0 10px rgba(74, 222, 128, 0.4);
          color: lighten(@nexus-primary, 10%);
        }
      }
    }
  }

  h2 {
    animation: fadeInUp 0.5s ease-out 0.1s both;
  }

  .auth-text-logo {
    animation: fadeInUp 0.5s ease-out both;
  }

  .auth-form {
    .form-row {
      display: flex;
      gap: 12px;

      .half-width {
        flex: 1;
      }
    }

    .dark-input {
      /deep/ .ivu-input {
        background: rgba(255, 255, 255, 0.03) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 12px !important;
        color: white !important;
        height: 44px !important;
        padding: 0 16px !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;

        &::placeholder {
          color: rgba(255, 255, 255, 0.25) !important;
        }

        &:focus {
          background: rgba(255, 255, 255, 0.05) !important;
          border-color: @nexus-primary !important;
          box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.1) !important;
        }
      }
    }

    .oj-captcha-flex {
      display: flex;
      gap: 12px;
      align-items: center;

      .captcha-input {
        flex: 1;
      }

      .captcha-box {
        width: 120px;
        height: 44px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.1);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;

        .captcha-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: invert(1) hue-rotate(180deg) brightness(1.5);
          transition: transform 0.3s;

          &:hover {
            transform: scale(1.05);
          }
        }
      }
    }

    .auth-btn {
      height: 48px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      background: @nexus-gradient;
      border: none;
      margin-top: 8px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 15px rgba(74, 222, 128, 0.2);
      animation: fadeInUp 0.5s ease-out 0.8s both;
      position: relative;
      overflow: hidden;

      &::after {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: linear-gradient(45deg,
            transparent,
            rgba(255, 255, 255, 0.1),
            transparent);
        transform: rotate(45deg);
        transition: 0.5s;
        pointer-events: none;
      }

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(74, 222, 128, 0.3);
        filter: brightness(1.1);

        &::after {
          left: 100%;
          top: 100%;
        }
      }

      &:active {
        transform: translateY(0);
      }
    }

    .auth-divider {
      display: flex;
      align-items: center;
      margin: 24px 0;
      gap: 12px;

      .line {
        flex: 1;
        height: 1px;
        background: rgba(255, 255, 255, 0.06);
      }

      span {
        color: rgba(255, 255, 255, 0.2);
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
    }

    .social-login-container {
      display: flex;
      flex-direction: row;
      justify-content: center;
      gap: 20px;
      margin-bottom: 24px;
      animation: fadeInUp 0.5s ease-out 1s both;

      .social-btn {
        width: 54px;
        height: 54px;
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.03);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

        .social-icon {
          width: 24px;
          height: 24px;
        }

        &:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-3px);
        }

        &.github:hover {
          color: white;
          border-color: rgba(255, 255, 255, 0.4);
          box-shadow: 0 5px 15px rgba(255, 255, 255, 0.1);
        }

        &.google:hover {
          color: #4285f4;
          border-color: #4285f4;
          box-shadow: 0 5px 15px rgba(66, 133, 244, 0.2);
        }
      }
    }

    .auth-term-text {
      margin-top: 20px;
      text-align: center;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.3);
      animation: fadeInUp 0.5s ease-out 0.9s both;

      a {
        color: rgba(255, 255, 255, 0.5);
        text-decoration: underline;

        &:hover {
          color: white;
        }
      }
    }
  }

  .ivu-form-item {
    &:nth-child(1) {
      animation: fadeInUp 0.5s ease-out 0.3s both;
    }

    &:nth-child(2) {
      animation: fadeInUp 0.5s ease-out 0.4s both;
    }

    &:nth-child(3) {
      animation: fadeInUp 0.5s ease-out 0.5s both;
    }

    &:nth-child(4) {
      animation: fadeInUp 0.5s ease-out 0.6s both;
    }

    &:nth-child(5) {
      animation: fadeInUp 0.5s ease-out 0.7s both;
    }

    &:nth-child(6) {
      animation: fadeInUp 0.5s ease-out 0.8s both;
    }
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
