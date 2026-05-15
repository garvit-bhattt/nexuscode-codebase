import Vue from 'vue'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import App from './App.vue'
import router from './router/viva'
import vivaModule from './store/viva'

Vue.use(VueRouter)
Vue.use(Vuex)

const store = new Vuex.Store({
  modules: { viva: vivaModule }
})

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
