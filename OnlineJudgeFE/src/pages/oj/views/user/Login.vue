<template>
  <div class="auth-page">
    <div class="auth-bg-grid"></div>
    <div class="auth-bg-orbs">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>
    <div class="auth-glass-container">
      <div class="auth-content">
        <div class="auth-header">
          <div class="auth-text-logo">NEXUSCODE</div>
          <h2>Welcome Back</h2>
          <p>Don't have an account yet? <router-link :to="{ name: 'register' }">Sign up</router-link></p>
        </div>

        <Form ref="formLogin" :model="formLogin" :rules="ruleLogin" class="auth-form">
          <FormItem prop="username">
            <Input type="text" v-model="formLogin.username" placeholder="Username" size="large" @on-enter="handleLogin"
              class="dark-input">
            </Input>
          </FormItem>

          <FormItem prop="password">
            <Input type="password" v-model="formLogin.password" placeholder="Password" size="large" @on-enter="handleLogin"
              class="dark-input">
            </Input>
          </FormItem>

          <FormItem prop="tfa_code" v-if="tfaRequired">
            <Input v-model="formLogin.tfa_code" placeholder="2FA Code" class="dark-input">
            <Icon type="ios-lightbulb-outline" slot="prepend"></Icon>
            </Input>
          </FormItem>

          <Button type="primary" @click="handleLogin" :loading="btnLoginLoading" class="auth-btn" long>
            Login
          </Button>

          <div class="auth-divider">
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
          </div>

          <div class="auth-footer-links">
            <router-link :to="{ name: 'apply-reset-password' }">Forgot Password?</router-link>
            <span class="dot-separator">•</span>
            <router-link to="/">Back to Home</router-link>
          </div>
        </Form>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '@oj/api'
import { FormMixin } from '@oj/components/mixins'
import { supabase } from '../../utils/supabase'

export default {
  mixins: [FormMixin],
  data() {
    const CheckRequiredTFA = (rule, value, callback) => {
      if (value !== '') {
        api.tfaRequiredCheck(value).then(res => {
          this.tfaRequired = res.data.data.result
        })
      }
      callback()
    }

    return {
      tfaRequired: false,
      btnLoginLoading: false,
      syncing: false,
      formLogin: {
        username: '',
        password: '',
        tfa_code: ''
      },
      ruleLogin: {
        username: [
          { required: true, trigger: 'blur' },
          { validator: CheckRequiredTFA, trigger: 'blur' }
        ],
        password: [
          { required: true, trigger: 'change', min: 6, max: 20 }
        ]
      }
    }
  },
  async mounted () {
    // 1. Check for session immediately (handles direct redirect with hash)
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      await this.syncSupabaseAuth(session)
    }

    // 2. Also listen for auth state changes for future events
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        await this.syncSupabaseAuth(session)
      }
    })
  },
  methods: {
    ...mapActions(['getProfile', 'changeModalStatus']),
    async syncSupabaseAuth(session) {
      if (this.syncing) return
      this.syncing = true
      this.btnLoginLoading = true
      try {
        await api.supabaseLogin({
          supabase_id: session.user.id,
          email: session.user.email,
          token: session.access_token
        })
        this.getProfile()
        this.$success(this.$i18n.t('m.Welcome_back'))
        const redirect = this.$route.query.redirect || '/'
        this.$router.push(redirect)
      } catch (e) {
        // Only show error if we haven't already logged in (to avoid double messages)
        if (!this.profile || !this.profile.user) {
          this.$error('Failed to sync with NexusCode backend')
        }
      } finally {
        this.btnLoginLoading = false
        this.syncing = false
      }
    },
    handleLogin() {
      this.validateForm('formLogin').then(valid => {
        this.btnLoginLoading = true
        let formData = Object.assign({}, this.formLogin)
        if (!this.tfaRequired) {
          delete formData['tfa_code']
        }
        api.login(formData).then(res => {
          this.btnLoginLoading = false
          this.getProfile()
          this.$success(this.$i18n.t('m.Welcome_back'))
          // Redirect logic
          const redirect = this.$route.query.redirect || '/'
          this.$router.push(redirect)
        }, _ => {
          this.btnLoginLoading = false
        })
      })
    },
    async socialLogin(provider) {
      this.btnLoginLoading = true
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: window.location.origin + '/login'
        }
      })
      if (error) {
        this.$error(error.message)
        this.btnLoginLoading = false
      }
    }
  },
  computed: {
    ...mapGetters(['website', 'profile'])
  }
}
</script>

<style lang="less" scoped>
@import "../../../../styles/theme.less";

.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #050508;
  padding: 20px;
  position: relative;
  overflow: hidden;

  .auth-bg-grid {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
    background-size: 80px 80px;
    opacity: 0.2;
    mask-image: radial-gradient(circle at center, black, transparent 80%);
    pointer-events: none;
    z-index: 0;
  }

  .auth-bg-orbs {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;

    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      will-change: transform, opacity;
      opacity: 0.6;
    }

    .orb-1 {
      width: 500px;
      height: 500px;
      top: -100px;
      right: -50px;
      background: radial-gradient(circle, rgba(74, 222, 128, 0.3), transparent 70%);
      animation: aura-drift-1 25s infinite alternate ease-in-out;
    }

    .orb-2 {
      width: 600px;
      height: 600px;
      bottom: -150px;
      left: -100px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.25), transparent 70%);
      animation: aura-drift-2 30s infinite alternate ease-in-out;
    }

    .orb-3 {
      width: 400px;
      height: 400px;
      top: 40%;
      left: 10%;
      background: radial-gradient(circle, rgba(0, 242, 255, 0.2), transparent 70%);
      animation: aura-drift-3 20s infinite alternate ease-in-out;
    }
  }

  .auth-glass-container {
    width: 100%;
    max-width: 440px;
    background: rgba(255, 255, 255, 0.02);
    backdrop-filter: blur(20px);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    border-radius: 32px;
    padding: 48px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    z-index: 1;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: linear-gradient(90deg, transparent, @nexus-primary, transparent);
      opacity: 0.5;
    }
  }
}

.auth-content {
  color: white;

  .auth-header {
    text-align: center;
    margin-bottom: 32px;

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
      font-size: 32px;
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

      a {
        color: @nexus-primary;
        font-weight: 600;
        margin-left: 4px;
        transition: all 0.2s;

        &:hover {
          text-shadow: 0 0 10px rgba(74, 222, 128, 0.4);
        }
      }
    }
  }

  .auth-form {
    .dark-input {
      /deep/ .ivu-input {
        background: rgba(255, 255, 255, 0.03) !important;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 12px !important;
        color: white !important;
        height: 52px !important;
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

    .auth-btn {
      height: 52px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      background: @nexus-gradient;
      border: none;
      margin-top: 8px;
      transition: all 0.3s;
      box-shadow: 0 4px 15px rgba(74, 222, 128, 0.2);

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(74, 222, 128, 0.3);
        filter: brightness(1.1);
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
      justify-content: center;
      gap: 20px;
      margin-bottom: 24px;

      .social-btn {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.03);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;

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
          border-color: rgba(255, 255, 255, 0.4);
          box-shadow: 0 5px 15px rgba(255, 255, 255, 0.1);
        }

        &.google:hover {
          border-color: #4285f4;
          box-shadow: 0 5px 15px rgba(66, 133, 244, 0.2);
        }
      }
    }

    .auth-footer-links {
      text-align: center;
      margin-top: 16px;

      a {
        color: rgba(255, 255, 255, 0.4);
        font-size: 13px;
        transition: color 0.2s;

        &:hover {
          color: white;
        }
      }

      .dot-separator {
        color: rgba(255, 255, 255, 0.15);
        margin: 0 8px;
        font-size: 10px;
      }
    }
  }
}

@keyframes aura-drift-1 {
  0% { transform: translate(0, 0) scale(1); opacity: 0.3; }
  50% { transform: translate(-100px, 80px) scale(1.1); opacity: 0.5; }
  100% { transform: translate(50px, -50px) scale(1.2); opacity: 0.4; }
}

@keyframes aura-drift-2 {
  0% { transform: translate(0, 0) scale(1.2); opacity: 0.4; }
  50% { transform: translate(120px, -100px) scale(1.1); opacity: 0.3; }
  100% { transform: translate(-80px, 50px) scale(1.3); opacity: 0.5; }
}

@keyframes aura-drift-3 {
  0% { transform: translate(0, 0) scale(1); opacity: 0.2; }
  50% { transform: translate(50px, 150px) scale(1.2); opacity: 0.4; }
  100% { transform: translate(-100px, -80px) scale(1.1); opacity: 0.3; }
}
</style>
