<template>
  <div class="auth-content">
    <div class="auth-header">
      <div class="auth-text-logo">NEXUSCODE</div>
      <h2>Welcome Back</h2>
      <p>Don't have an account yet? <a @click.stop="handleBtnClick('register')">Sign up</a></p>
    </div>

    <Form ref="formLogin" :model="formLogin" :rules="ruleLogin" class="auth-form">
      <FormItem prop="username">
        <Input type="text" v-model="formLogin.username" placeholder="email address" size="large" @on-enter="handleLogin"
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
        <!-- Removed "OR" text per Option A -->
        <div class="line"></div>
      </div>

      <!-- Social Icons Removed per Option A -->

      <div class="auth-footer-links">
        <a @click.stop="goResetPassword">Forgot Password?</a>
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
  methods: {
    ...mapActions(['changeModalStatus', 'getProfile']),
    handleBtnClick(mode) {
      this.changeModalStatus({
        mode,
        visible: true
      })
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
          this.changeModalStatus({ visible: false })
          this.getProfile()
          this.$success(this.$i18n.t('m.Welcome_back'))
        }, _ => {
          this.btnLoginLoading = false
        })
      })
    },
    goResetPassword() {
      this.changeModalStatus({ visible: false })
      this.$router.push({ name: 'apply-reset-password' })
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
    .dark-input {
      /deep/ .ivu-input {
        background: rgba(255, 255, 255, 0.03) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 12px !important;
        color: white !important;
        height: 48px !important;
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

      /deep/ .ivu-input-group-prepend {
        background: rgba(255, 255, 255, 0.05) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-right: none !important;
        border-radius: 12px 0 0 12px !important;
        color: @nexus-primary !important;
        padding: 0 12px !important;
        font-size: 18px !important;
      }

      /deep/ .ivu-input-group-with-prepend .ivu-input {
        border-radius: 0 12px 12px 0 !important;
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
      animation: fadeInUp 0.5s ease-out 0.5s both;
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

      .line {
        flex: 1;
        height: 1px;
        background: rgba(255, 255, 255, 0.06);
      }
    }

    .auth-footer-links {
      text-align: center;
      animation: fadeInUp 0.5s ease-out 0.6s both;

      a {
        color: rgba(255, 255, 255, 0.4);
        font-size: 13px;
        transition: color 0.2s;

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
