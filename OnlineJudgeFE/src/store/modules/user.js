import types from "../types";
import api from "@oj/api";
import storage from "@/utils/storage";
import i18n from "@/i18n";
import { STORAGE_KEY, USER_TYPE, PROBLEM_PERMISSION } from "@/utils/constants";

const state = {
  profile: {},
};

const getters = {
  user: (state) => state.profile.user || {},
  profile: (state) => state.profile,
  isAuthenticated: (state, getters) => {
    return !!getters.user.id;
  },
  isAdminRole: (state, getters) => {
    const adminType = getters.user.admin_type;
    return (
      adminType === USER_TYPE.ADMIN ||
      adminType === USER_TYPE.SUPER_ADMIN ||
      adminType === "Admin" ||
      adminType === "Super Admin"
    );
  },
  isSuperAdmin: (state, getters) => {
    return getters.user.admin_type === USER_TYPE.SUPER_ADMIN;
  },
  isOrgAdmin: (state, getters) => {
    return !!getters.user.is_org_admin;
  },
  hasProblemPermission: (state, getters) => {
    return getters.user.problem_permission !== PROBLEM_PERMISSION.NONE;
  },
};

const mutations = {
  [types.CHANGE_PROFILE](state, { profile }) {
    state.profile = profile;
    if (profile.language) {
      i18n.locale = profile.language;
    }
    storage.set(STORAGE_KEY.AUTHED, !!profile.user);
  },
};

const actions = {
  getProfile({ commit }) {
    api.getUserInfo().then((res) => {
      commit(types.CHANGE_PROFILE, {
        profile: res.data.data || {},
      });
    });
  },
  clearProfile({ commit }) {
    commit(types.CHANGE_PROFILE, {
      profile: {},
    });
    storage.clear();
  },
};

export default {
  state,
  getters,
  actions,
  mutations,
};
