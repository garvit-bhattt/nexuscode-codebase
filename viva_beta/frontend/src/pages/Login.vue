<template>
  <div class="login-page">
    <div class="login-card card max-w-400 mx-auto">
      <h1 class="text-center" style="color:var(--primary)">AI Viva</h1>
      <p class="text-center slate">Sign in to access your viva sessions</p>

      <div v-if="error" class="alert alert-danger mt-16">{{ error }}</div>

      <div class="flex-col gap-12 mt-24">
        <input class="input" v-model="username" placeholder="Username" @keyup.enter="login" />
        <input class="input" v-model="password" type="password" placeholder="Password" @keyup.enter="login" />
        <button class="btn btn-primary" @click="login" :disabled="loggingIn" style="width:100%">
          {{ loggingIn ? 'Signing in...' : 'Sign In' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import ajax from '@/utils/ajax'

export default {
  name: 'VivaLogin',
  data () {
    return { username: '', password: '', loggingIn: false, error: '' }
  },
  methods: {
    async login () {
      if (!this.username || !this.password) return
      this.loggingIn = true
      this.error = ''
      try {
        const res = await ajax.post('/login/', {
          username: this.username,
          password: this.password
        })
        if (res.error === null) {
          this.$router.push('/viva/student')
        } else {
          this.error = res.data || 'Login failed'
        }
      } catch (e) {
        this.error = 'Network error'
      }
      this.loggingIn = false
    }
  }
}
</script>

<style scoped>
.login-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; }
.login-card { width: 100%; }
.max-w-400 { max-width: 400px; }
.slate { color: var(--slate); }
</style>
