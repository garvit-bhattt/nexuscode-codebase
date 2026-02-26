import types from "../types";

const state = {
  problemSettings: {
    language: "",
    activePanel: "description",
    panePercent: 50,
  },
};

const getters = {
  problemSettings: (state) => state.problemSettings,
};

const mutations = {
  [types.UPDATE_PROBLEM_SETTINGS](state, settings) {
    state.problemSettings = { ...state.problemSettings, ...settings };
  },
};

const actions = {
  updateProblemSettings({ commit }, settings) {
    commit(types.UPDATE_PROBLEM_SETTINGS, settings);
  },
};

export default {
  state,
  getters,
  mutations,
  actions,
};
