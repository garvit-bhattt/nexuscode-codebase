import types from "../types";

const state = {
  navigationIds: {
    prev_id: null,
    next_id: null,
  },
  problemListDrawerVisible: false,
  problemRunning: false,
  problemSubmitting: false,
  runTrigger: 0,
  submitTrigger: 0,
  problemType: null,
};

const getters = {
  navigationIds: (state) => state.navigationIds,
  problemListDrawerVisible: (state) => state.problemListDrawerVisible,
  problemRunning: (state) => state.problemRunning,
  problemSubmitting: (state) => state.problemSubmitting,
  runTrigger: (state) => state.runTrigger,
  submitTrigger: (state) => state.submitTrigger,
  problemType: (state) => state.problemType,
};

const mutations = {
  [types.SET_PROBLEM_NAVIGATION](state, payload) {
    state.navigationIds = payload;
  },
  [types.TOGGLE_PROBLEM_LIST_DRAWER](state, visible) {
    state.problemListDrawerVisible = visible;
  },
  [types.UPDATE_PROBLEM_RUNNING](state, running) {
    state.problemRunning = running;
  },
  [types.UPDATE_PROBLEM_SUBMITTING](state, submitting) {
    state.problemSubmitting = submitting;
  },
  [types.TRIGGER_RUN_CODE](state) {
    state.runTrigger++;
  },
  [types.TRIGGER_SUBMIT_CODE](state) {
    state.submitTrigger++;
  },
  [types.SET_PROBLEM_TYPE](state, type) {
    state.problemType = type;
  },
};

const actions = {
  setProblemNavigation({ commit }, payload) {
    commit(types.SET_PROBLEM_NAVIGATION, payload);
  },
  toggleProblemListDrawer({ commit }, visible) {
    commit(types.TOGGLE_PROBLEM_LIST_DRAWER, visible);
  },
  updateProblemRunning({ commit }, running) {
    commit(types.UPDATE_PROBLEM_RUNNING, running);
  },
  updateProblemSubmitting({ commit }, submitting) {
    commit(types.UPDATE_PROBLEM_SUBMITTING, submitting);
  },
  triggerRunCode({ commit }) {
    commit(types.TRIGGER_RUN_CODE);
  },
  triggerSubmitCode({ commit }) {
    commit(types.TRIGGER_SUBMIT_CODE);
  },
  setProblemType({ commit }, type) {
    commit(types.SET_PROBLEM_TYPE, type);
  },
};

export default {
  state,
  getters,
  mutations,
  actions,
};
