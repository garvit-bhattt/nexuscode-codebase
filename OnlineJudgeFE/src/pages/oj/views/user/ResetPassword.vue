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
          <h2>{{$t('m.Reset_Password')}}</h2>
          <p v-if="!resetSuccess">Secure your account with a new password</p>
        </div>

        <template v-if="!resetSuccess">
          <Form ref="formResetPassword" :model="formResetPassword" :rules="ruleResetPassword" class="auth-form">
            <FormItem prop="password">
              <Input type="password" v-model="formResetPassword.password" :placeholder="$t('m.RPassword')" size="large" @on-enter="resetPassword"
                class="dark-input">
              </Input>
            </FormItem>

            <FormItem prop="passwordAgain">
              <Input type="password" v-model="formResetPassword.passwordAgain" :placeholder="$t('m.RPassword_Again')" size="large" @on-enter="resetPassword"
                class="dark-input">
              </Input>
            </FormItem>

            <FormItem prop="captcha">
              <div class="nexuscode-captcha-flex">
                <Input v-model="formResetPassword.captcha" :placeholder="$t('m.RCaptcha')" size="large" @on-enter="resetPassword"
                  class="dark-input captcha-input">
                </Input>
                <div class="captcha-box">
                  <Tooltip content="Click to refresh" placement="top">
                    <img :src="captchaSrc" @click="getCaptchaSrc" class="captcha-img" />
                  </Tooltip>
                </div>
              </div>
            </FormItem>

            <Button type="primary" @click="resetPassword" :loading="btnLoading" class="auth-btn" long>
              {{$t('m.Reset_Password')}}
            </Button>

            <div class="auth-footer-links">
              <router-link :to="{ name: 'login' }">Back to Login</router-link>
            </div>
          </Form>
        </template>

        <template v-else>
          <div class="success-message">
            <div class="success-icon">
              <Icon type="md-checkmark-circle" />
            </div>
            <h3>Password Restored</h3>
            <p>{{$t('m.Your_password_has_been_reset')}}</p>
            <Button type="primary" @click="$router.push({name: 'login'})" class="auth-btn" long style="margin-top: 24px;">
              Login Now
            </Button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
  import {FormMixin} from '@oj/components/mixins'
  import api from '@oj/api'

  export default {
    name: 'reset-password',
    mixins: [FormMixin],
    data () {
      const CheckPassword = (rule, value, callback) => {
        if (this.formResetPassword.passwordAgain !== '') {
          this.$refs.formResetPassword.validateField('passwordAgain')
        }
        callback()
      }

      const CheckAgainPassword = (rule, value, callback) => {
        if (value !== this.formResetPassword.password) {
          callback(new Error(this.$i18n.t('m.password_does_not_match')))
        }
        callback()
      }
      return {
        btnLoading: false,
        captchaSrc: '',
        resetSuccess: false,
        formResetPassword: {
          captcha: '',
          password: '',
          passwordAgain: '',
          token: ''
        },
        ruleResetPassword: {
          password: [
            {required: true, trigger: 'blur', min: 6, max: 20},
            {validator: CheckPassword, trigger: 'blur'}
          ],
          passwordAgain: [
            {required: true, validator: CheckAgainPassword, trigger: 'change'}
          ],
          captcha: [
            {required: true, trigger: 'blur', min: 1, max: 10}
          ]
        }
      }
    },
    mounted () {
      this.formResetPassword.token = this.$route.params.token
      this.getCaptchaSrc()
    },
    methods: {
      resetPassword () {
        this.validateForm('formResetPassword').then(valid => {
          this.btnLoading = true
          let data = Object.assign({}, this.formResetPassword)
          delete data.passwordAgain
          api.resetPassword(data).then(res => {
            this.btnLoading = false
            this.resetSuccess = true
          }, _ => {
            this.btnLoading = false
            this.formResetPassword.captcha = ''
            this.getCaptchaSrc()
          })
        })
      }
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
    .orb { position: absolute; border-radius: 50%; filter: blur(80px); will-change: transform, opacity; opacity: 0.6; }
    .orb-1 { width: 500px; height: 500px; top: -100px; right: -50px; background: radial-gradient(circle, rgba(74, 222, 128, 0.3), transparent 70%); animation: aura-drift-1 25s infinite alternate ease-in-out; }
    .orb-2 { width: 600px; height: 600px; bottom: -150px; left: -100px; background: radial-gradient(circle, rgba(99, 102, 241, 0.25), transparent 70%); animation: aura-drift-2 30s infinite alternate ease-in-out; }
    .orb-3 { width: 400px; height: 400px; top: 40%; left: 10%; background: radial-gradient(circle, rgba(0, 242, 255, 0.2), transparent 70%); animation: aura-drift-3 20s infinite alternate ease-in-out; }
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
    position: relative;
    overflow: hidden;
    &::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 2px; background: linear-gradient(90deg, transparent, @nexus-primary, transparent); opacity: 0.5; }
  }
}

.auth-content {
  color: white;
  .auth-header {
    text-align: center;
    margin-bottom: 32px;
    .auth-text-logo { font-family: "Inter", sans-serif; font-weight: 800; letter-spacing: 4px; font-size: 14px; color: @nexus-primary; margin-bottom: 12px; text-shadow: 0 0 15px rgba(74, 222, 128, 0.4); }
    h2 { font-family: "Playfair Display", serif; font-size: 32px; font-weight: 700; margin-bottom: 8px; background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
    p { color: rgba(255, 255, 255, 0.5); font-size: 14px; }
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
        &::placeholder { color: rgba(255, 255, 255, 0.25) !important; }
        &:focus { background: rgba(255, 255, 255, 0.05) !important; border-color: @nexus-primary !important; box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.1) !important; }
      }
    }

    .nexuscode-captcha-flex {
      display: flex;
      gap: 12px;
      align-items: center;
      .captcha-input { flex: 1; }
      .captcha-box {
        width: 120px;
        height: 52px;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 12px;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
        overflow: hidden;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        .captcha-img { width: 100%; height: 100%; object-fit: cover; transition: opacity 0.2s; &:hover { opacity: 0.8; } }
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
      margin: 24px 0;
      transition: all 0.3s;
      box-shadow: 0 4px 15px rgba(74, 222, 128, 0.2);
      &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(74, 222, 128, 0.3); filter: brightness(1.1); }
    }

    .auth-footer-links { text-align: center; margin-top: 16px; a { color: rgba(255, 255, 255, 0.4); font-size: 13px; transition: color 0.2s; &:hover { color: white; } } }
  }

  .success-message {
    text-align: center;
    padding: 10px 0;
    .success-icon { font-size: 64px; color: @nexus-primary; margin-bottom: 24px; filter: drop-shadow(0 0 15px rgba(74, 222, 128, 0.3)); }
    h3 { font-size: 24px; font-weight: 700; margin-bottom: 12px; color: white; }
    p { color: rgba(255, 255, 255, 0.6); line-height: 1.6; }
  }
}

@keyframes aura-drift-1 { 0% { transform: translate(0, 0) scale(1); opacity: 0.3; } 50% { transform: translate(-100px, 80px) scale(1.1); opacity: 0.5; } 100% { transform: translate(50px, -50px) scale(1.2); opacity: 0.4; } }
@keyframes aura-drift-2 { 0% { transform: translate(0, 0) scale(1.2); opacity: 0.4; } 50% { transform: translate(120px, -100px) scale(1.1); opacity: 0.3; } 100% { transform: translate(-80px, 50px) scale(1.3); opacity: 0.5; } }
@keyframes aura-drift-3 { 0% { transform: translate(0, 0) scale(1); opacity: 0.2; } 50% { transform: translate(50px, 150px) scale(1.2); opacity: 0.4; } 100% { transform: translate(-100px, -80px) scale(1.1); opacity: 0.3; } }
</style>
