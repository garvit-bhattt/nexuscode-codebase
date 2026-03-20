import types from "../types";

const state = {
  navigationIds: {
    prev_id: null,
    next_id: null,
  },
  problemListDrawerVisible: false,
};

const getters = {
  navigationIds: (state) => state.navigationIds,
  problemListDrawerVisible: (state) => state.problemListDrawerVisible,
};

const mutations = {
  [types.SET_PROBLEM_NAVIGATION](state, payload) {
    state.navigationIds = payload;
  },
  [types.TOGGLE_PROBLEM_LIST_DRAWER](state, visible) {
    state.problemListDrawerVisible = visible;
  },
};

const actions = {
  setProblemNavigation({ commit }, payload) {
    commit(types.SET_PROBLEM_NAVIGATION, payload);
  },
  toggleProblemListDrawer({ commit }, visible) {
    commit(types.TOGGLE_PROBLEM_LIST_DRAWER, visible);
  },
};

export default {
  state,
  getters,
  mutations,
  actions,
};
