import types from '../types'

const state = {
  problemSettings: {
    language: '',
    activePanel: 'description',
    panePercent: 50
  },
  theme: 'solar-forge'
}

const getters = {
  problemSettings: (state) => state.problemSettings,
  theme: (state) => state.theme
}

const mutations = {
  [types.UPDATE_PROBLEM_SETTINGS] (state, settings) {
    state.problemSettings = { ...state.problemSettings, ...settings }
  },
  RESET_WORKSPACE_LAYOUT (state) {
    state.problemSettings.panePercent = 50
  },
  [types.CHANGE_NEXUS_THEME] (state, theme) {
    state.theme = theme
  }
}

const actions = {
  updateProblemSettings ({ commit }, settings) {
    commit(types.UPDATE_PROBLEM_SETTINGS, settings)
  },
  resetLayout ({ commit }) {
    commit('RESET_WORKSPACE_LAYOUT')
  },
  changeTheme ({ commit }, theme) {
    commit(types.CHANGE_NEXUS_THEME, theme)
    document.documentElement.setAttribute('data-theme', theme)
  }
}

export default {
  state,
  getters,
  mutations,
  actions
}
