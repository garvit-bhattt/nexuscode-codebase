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
    ...mapGetters(['website', 'modalStatus']),
    visible: {
      get() {
        return this.modalStatus.visible
      },
      set(value) {
        this.changeModalStatus({ visible: value })
      }
    }
  }
}
</script>
