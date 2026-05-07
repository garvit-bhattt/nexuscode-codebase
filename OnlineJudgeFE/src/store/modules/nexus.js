import types from '../types'

const state = {
  problemSettings: {
    language: '',
    activePanel: 'description',
    panePercent: 50,
    workspaceSettingsVisible: false
  },
  theme: 'terracotta-forge'
}

const getters = {
  problemSettings: (state) => state.problemSettings,
  theme: (state) => state.theme,
  workspaceSettingsVisible: (state) => state.problemSettings.workspaceSettingsVisible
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
  },
  TOGGLE_WORKSPACE_SETTINGS (state, visible) {
    state.problemSettings.workspaceSettingsVisible = visible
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
  },
  toggleWorkspaceSettings ({ commit }, visible) {
    commit('TOGGLE_WORKSPACE_SETTINGS', visible)
  }
}

export default {
  state,
  getters,
  mutations,
  actions
}
