import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import contest from './modules/contest'
import nexus from './modules/nexus'
import problem from './modules/problem'
import api from '@oj/api'
import types from './types'
import createPersistedState from 'vuex-persistedstate'

Vue.use(Vuex)
const debug = process.env.NODE_ENV !== 'production'

const rootState = {
  website: {},
  modalStatus: {
    mode: 'login', // or 'register',
    visible: false
  },
  celebrationTrigger: 0
}

const rootGetters = {
  website (state) {
    return state.website
  },
  modalStatus (state) {
    return state.modalStatus
  },
  celebrationTrigger (state) {
    return state.celebrationTrigger
  }
}

const rootMutations = {
  [types.UPDATE_WEBSITE_CONF] (state, payload) {
    state.website = payload.websiteConfig
  },
  [types.CHANGE_MODAL_STATUS] (state, { mode, visible }) {
    if (mode !== undefined) {
      state.modalStatus.mode = mode
    }
    if (visible !== undefined) {
      state.modalStatus.visible = visible
    }
  },
  [types.TRIGGER_CELEBRATION] (state) {
    state.celebrationTrigger++
  }
}

const rootActions = {
  getWebsiteConfig ({ commit }) {
    api.getWebsiteConf().then((res) => {
      const websiteConfig = res.data.data || {}

      commit(types.UPDATE_WEBSITE_CONF, {
        websiteConfig
      })

      if (typeof window !== 'undefined') {
        const jitsiDomain = websiteConfig.jitsi_domain || websiteConfig.jitsiDomain || ''

        window.__NEXUS_CONFIG__ = Object.assign({}, window.__NEXUS_CONFIG__, {
          jitsiDomain
        })

        window.__NEXUS_APP_CONFIG__ = Object.assign({}, window.__NEXUS_APP_CONFIG__, {
          jitsiDomain
        })
      }
    })
  },
  changeModalStatus ({ commit }, payload) {
    commit(types.CHANGE_MODAL_STATUS, payload)
  },
  changeDomTitle ({ commit, state }, payload) {
    if (payload && payload.title) {
      window.document.title = 'NEXUSCODE | ' + payload.title
    } else {
      window.document.title = 'NEXUSCODE | ' + (state.route.meta.title || '')
    }

    if (payload && payload.description) {
      const meta = document.getElementById('meta-description')
      if (meta) {
        meta.setAttribute('content', payload.description)
      }
    }
  },
  triggerCelebration ({ commit }) {
    commit(types.TRIGGER_CELEBRATION)
  }
}

export default new Vuex.Store({
  modules: {
    user,
    contest,
    nexus,
    problem
  },
  state: rootState,
  getters: rootGetters,
  mutations: rootMutations,
  actions: rootActions,
  strict: debug,
  plugins: [
    createPersistedState({
      key: 'nexus-code-v2',
      paths: ['nexus', 'user']
    })
  ]
})

export { types }
