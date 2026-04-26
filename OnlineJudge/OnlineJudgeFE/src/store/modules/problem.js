import types from "../types";

const state = {
  navigationIds: {
    prev_id: null,
    next_id: null,
  },
};

const getters = {
  navigationIds: (state) => state.navigationIds,
};

const mutations = {
  [types.SET_PROBLEM_NAVIGATION](state, payload) {
    state.navigationIds = payload;
  },
};

const actions = {
  setProblemNavigation({ commit }, payload) {
    commit(types.SET_PROBLEM_NAVIGATION, payload);
  },
};

export default {
  state,
  getters,
  mutations,
  actions,
};
