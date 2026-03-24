import Vue from "vue";
import store from "@/store";
import axios from "axios";

Vue.prototype.$http = axios;
axios.defaults.baseURL = "/api";
axios.defaults.xsrfHeaderName = "X-CSRFToken";
axios.defaults.xsrfCookieName = "csrftoken";
axios.defaults.withCredentials = true;

export default {
  getWebsiteConf(params) {
    return ajax("website", "get", {
      params,
    });
  },
  getAnnouncementList(offset, limit) {
    let params = {
      offset: offset,
      limit: limit,
    };
    return ajax("announcement", "get", {
      params,
    });
  },
  login(data) {
    return ajax("login", "post", {
      data,
    });
  },
  checkUsernameOrEmail(username, email) {
    return ajax("check_username_or_email", "post", {
      data: {
        username,
        email,
      },
    });
  },
  // 注册
  register(data) {
    return ajax("register", "post", {
      data,
    });
  },
  logout() {
    return ajax("logout", "get");
  },
  getCaptcha() {
    return ajax("captcha", "get");
  },
  getUserInfo(username = undefined) {
    return ajax("profile", "get", {
      params: {
        username,
      },
    });
  },
  updateProfile(profile) {
    return ajax("profile", "put", {
      data: profile,
    });
  },
  getSubmissionHeatmap(username) {
    return ajax("submission_heatmap", "get", {
      params: {
        username,
      },
    });
  },
  getProblemHint(data) {
    return ajax("problem/hint", "post", {
      data,
    });
  },
  getDailyChallenge() {
    return ajax("problem/daily_challenge", "get");
  },
  runCode(data) {
    return ajax("code_run", "post", {
      data,
    });
  },
  freshDisplayID(userID) {
    return ajax("profile/fresh_display_id", "get", {
      params: {
        user_id: userID,
      },
    });
  },
  twoFactorAuth(method, data) {
    return ajax("two_factor_auth", method, {
      data,
    });
  },
  tfaRequiredCheck(username) {
    return ajax("tfa_required", "post", {
      data: {
        username,
      },
    });
  },
  getSessions() {
    return ajax("sessions", "get");
  },
  deleteSession(sessionKey) {
    return ajax("sessions", "delete", {
      params: {
        session_key: sessionKey,
      },
    });
  },
  applyResetPassword(data) {
    return ajax("apply_reset_password", "post", {
      data,
    });
  },
  resetPassword(data) {
    return ajax("reset_password", "post", {
      data,
    });
  },
  changePassword(data) {
    return ajax("change_password", "post", {
      data,
    });
  },
  changeEmail(data) {
    return ajax("change_email", "post", {
      data,
    });
  },
  getLanguages() {
    return ajax("languages", "get");
  },
  getProblemTagList() {
    return ajax("problem/tags", "get");
  },
  getProblemList(offset, limit, searchParams = {}) {
    let params = {
      paging: true,
      offset,
      limit,
    };
    Object.keys(searchParams).forEach((element) => {
      if (searchParams[element]) {
        params[element] = searchParams[element];
      }
    });
    return ajax("problem", "get", {
      params: params,
    });
  },
  pickone() {
    return ajax("pickone", "get");
  },
  getProblem(problemID) {
    return ajax("problem", "get", {
      params: {
        problem_id: problemID,
      },
    });
  },
  getProblemEditorial(problemID) {
    return ajax("problem/editorial", "get", {
      params: {
        problem_id: problemID,
      },
    });
  },
  getContestList(offset, limit, searchParams) {
    let params = {
      offset,
      limit,
    };
    if (searchParams !== undefined) {
      Object.keys(searchParams).forEach((element) => {
        if (searchParams[element]) {
          params[element] = searchParams[element];
        }
      });
    }
    return ajax("contests", "get", {
      params,
    });
  },
  getContest(id) {
    return ajax("contest", "get", {
      params: {
        id,
      },
    });
  },
  contestStart(contestID) {
    return ajax("contest/start", "post", { data: { contest_id: contestID } });
  },
  contestStop(attemptId, payload = {}) {
    return ajax("contest/stop", "post", {
      data: { attempt_id: attemptId, ...payload },
    });
  },
  contestProctor(attemptId, payload = {}) {
    return ajax("contest/proctor", "post", {
      data: { attempt_id: attemptId, ...payload },
    });
  },
  getContestUserOverview(contestID) {
    return ajax("contest/user_overview", "get", {
      params: { contest_id: contestID },
    });
  },
  getContestUserAttempts() {
    return ajax("contest/user_attempts", "get");
  },
  getContestProctoringMonitor(contestID = null) {
    const params = {};
    if (contestID) {
      params.contest_id = contestID;
    }
    return ajax("contest/proctoring_monitor", "get", { params });
  },
  getContestAccess(contestID) {
    return ajax("contest/access", "get", {
      params: {
        contest_id: contestID,
      },
    });
  },
  checkContestPassword(contestID, password) {
    return ajax("contest/password", "post", {
      data: {
        contest_id: contestID,
        password,
      },
    });
  },
  getContestAnnouncementList(contestId) {
    return ajax("contest/announcement", "get", {
      params: {
        contest_id: contestId,
      },
    });
  },
  getContestProblemList(contestId) {
    return ajax("contest/problem", "get", {
      params: {
        contest_id: contestId,
      },
    });
  },
  getContestProblem(problemID, contestID) {
    return ajax("contest/problem", "get", {
      params: {
        contest_id: contestID,
        problem_id: problemID,
      },
    });
  },
  submitCode(data) {
    return ajax("submission", "post", {
      data,
    });
  },
  getSubmissionList(offset, limit, params) {
    params.limit = limit;
    params.offset = offset;
    return ajax("submissions", "get", {
      params,
    });
  },
  getContestSubmissionList(offset, limit, params) {
    params.limit = limit;
    params.offset = offset;
    return ajax("contest_submissions", "get", {
      params,
    });
  },
  getSubmission(id) {
    return ajax("submission", "get", {
      params: {
        id,
      },
    });
  },
  submissionExists (problemID, contestID = null) {
    let params = {
      problem_id: problemID
    }
    if (contestID) {
      params.contest_id = contestID
    }
    return ajax('submission_exists', 'get', {
      params: params
    })
  },
  getSubmissionAnalysis(submissionID) {
    return ajax("submission_analysis", "get", {
      params: {
        id: submissionID,
      },
    });
  },
  submissionRejudge(id) {
    return ajax("admin/submission/rejudge", "get", {
      params: {
        id,
      },
    });
  },
  requeuePendingSubmissions(data = {}) {
    return ajax("admin/submission/requeue_pending", "post", {
      data,
    });
  },
  updateSubmission(data) {
    return ajax("submission", "put", {
      data,
    });
  },
  getUserRank(offset, limit, rule = "acm") {
    let params = {
      offset,
      limit,
      rule,
    };
    return ajax("user_rank", "get", {
      params,
    });
  },
  getContestRank(params) {
    return ajax("contest_rank", "get", {
      params,
    });
  },
  getACMACInfo(params) {
    return ajax("admin/contest/acm_helper", "get", {
      params,
    });
  },
  updateACInfoCheckedStatus(data) {
    return ajax("admin/contest/acm_helper", "put", {
      data,
    });
  },
  // Discussions - Legacy
  getDiscussions(params = {}) {
    return ajax("discussion", "get", { params });
  },
  createDiscussion(data) {
    return ajax("discussion", "post", { data });
  },

  // Discussion System - New API
  getDiscussionThreads(params = {}) {
    return ajax("discussion/threads/", "get", { params });
  },
  getDiscussionThread(id) {
    return ajax(`discussion/threads/${id}/`, "get");
  },
  createDiscussionThread(data) {
    return ajax("discussion/threads/create/", "post", { data });
  },
  updateDiscussionThread(id, data) {
    return ajax(`discussion/threads/${id}/`, "put", { data });
  },
  deleteDiscussionThread(id) {
    return ajax(`discussion/threads/${id}/`, "delete");
  },
  createDiscussionReply(threadId, data) {
    return ajax(`discussion/threads/${threadId}/replies/`, "post", { data });
  },
  updateDiscussionReply(id, data) {
    return ajax(`discussion/replies/${id}/`, "put", { data });
  },
  deleteDiscussionReply(id) {
    return ajax(`discussion/replies/${id}/`, "delete");
  },
  voteDiscussion(data) {
    return ajax("discussion/vote/", "post", { data });
  },
  toggleBookmark(threadId) {
    return ajax(`discussion/threads/${threadId}/bookmark/`, "post");
  },
  toggleSubscription(threadId) {
    return ajax(`discussion/threads/${threadId}/subscribe/`, "post");
  },
  getDiscussionTags() {
    return ajax("discussion/tags/", "get");
  },
  getUserReputation(userId) {
    return ajax(`discussion/users/${userId}/reputation/`, "get");
  },
  getDiscussionNotifications(params = {}) {
    return ajax("discussion/notifications/", "get", { params });
  },
  markNotificationsRead(data) {
    return ajax("discussion/notifications/", "post", { data });
  },
  // ========== NOTIFICATION APIs ==========
  getNotifications(params = {}) {
    return ajax("notification/", "get", { params });
  },
  getNotificationCount() {
    return ajax("notification/count/", "get");
  },
  markNotificationRead(data) {
    return ajax("notification/mark-read/", "post", { data });
  },
  markNotificationsSeen() {
    return ajax("notification/mark-seen/", "post", { data: {} });
  },
  deleteNotification(data) {
    return ajax("notification/delete/", "post", { data });
  },
  getNotificationPreferences() {
    return ajax("notification/preferences/", "get");
  },
  updateNotificationPreferences(data) {
    return ajax("notification/preferences/", "put", { data });
  },
  // ========== NEXUS APIs ==========
  getNexusProjects(offset, limit) {
    return ajax("nexus/projects/", "get", { params: { offset, limit } });
  },
  getNexusProject(id) {
    return ajax("nexus/projects/", "get", { params: { id } });
  },
  createNexusProject(data) {
    return ajax("nexus/projects/", "post", { data });
  },
  updateNexusProject(id, data) {
    return ajax("nexus/projects/", "patch", { params: { id }, data });
  },
  deleteNexusProject(id) {
    return ajax("nexus/projects/", "delete", { params: { id } });
  },
  // ========== SOVEREIGN APIs ==========
  sovereignHandshake(data) {
    return ajax("contest/sovereign_handshake/", "post", { data });
  },
  sovereignHeartbeat(data) {
    return ajax("contest/sovereign_heartbeat/", "post", { data });
  },
};

/**
 * @param url
 * @param method get|post|put|delete...
 * @param params like queryString. if a url is index?a=1&b=2, params = {a: '1', b: '2'}
 * @param data post data, use for method put|post
 * @returns {Promise}
 */
function ajax(url, method, options) {
  if (options !== undefined) {
    var { params = {}, data = {} } = options;
  } else {
    params = data = {};
  }
  return new Promise((resolve, reject) => {
    axios({
      url,
      method,
      params,
      data,
    }).then(
      (res) => {
        // API正常返回(status=20x), 是否错误通过有无error判断
        if (res.data.error !== null) {
          Vue.prototype.$error(res.data.data);
          reject(res);
          // 若后端返回为登录，则为session失效，应退出当前登录用户
          if (
            typeof res.data.data === "string" &&
            res.data.data.startsWith("Please login")
          ) {
            store.dispatch("changeModalStatus", {
              mode: "login",
              visible: true,
            });
          }
        } else {
          resolve(res);
          // if (method !== 'get') {
          //   Vue.prototype.$success('Succeeded')
          // }
        }
      },
      (res) => {
        // API请求异常，一般为Server error 或 network error
        reject(res);
        if (res && res.data && res.data.data) {
          Vue.prototype.$error(res.data.data);
        } else {
          Vue.prototype.$error("Network error");
        }
      }
    );
  });
}
