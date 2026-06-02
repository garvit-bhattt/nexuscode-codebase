import Vue from "vue";
import router from "./router";
import axios from "axios";
import utils from "@/utils/utils";

Vue.prototype.$http = axios;
axios.defaults.baseURL = "/api";
axios.defaults.xsrfHeaderName = "X-CSRFToken";
axios.defaults.xsrfCookieName = "csrftoken";

export default {
  // 登录
  login(username, password) {
    return ajax("login", "post", {
      data: {
        username,
        password,
      },
    });
  },
  logout() {
    return ajax("logout", "get");
  },
  getProfile() {
    return ajax("profile", "get");
  },
  // 获取公告列表
  getAnnouncementList(offset, limit) {
    return ajax("admin/announcement", "get", {
      params: {
        paging: true,
        offset,
        limit,
      },
    });
  },
  // 删除公告
  deleteAnnouncement(id) {
    return ajax("admin/announcement", "delete", {
      params: {
        id,
      },
    });
  },
  // 修改公告
  updateAnnouncement(data) {
    return ajax("admin/announcement", "put", {
      data,
    });
  },
  // 添加公告
  createAnnouncement(data) {
    return ajax("admin/announcement", "post", {
      data,
    });
  },
  // 获取用户列表
  getUserList(offset, limit, keyword, sortOrder, userCategory, batchId) {
    let params = { paging: true, offset, limit };
    if (keyword) {
      params.keyword = keyword;
    }
    if (sortOrder) {
      params.sort_order = sortOrder;
    }
    if (userCategory) {
      params.user_category = userCategory;
    }
    if (batchId) {
      params.batch_id = batchId;
    }
    return ajax("admin/user", "get", {
      params: params,
    });
  },
  // 获取单个用户信息
  getUser(id) {
    return ajax("admin/user", "get", {
      params: {
        id,
      },
    });
  },
  // 编辑用户
  editUser(data) {
    return ajax("admin/user", "put", {
      data,
    });
  },
  deleteUsers(id) {
    return ajax("admin/user", "delete", {
      params: {
        id,
      },
    });
  },
  importUsers(users) {
    return ajax("admin/user", "post", {
      data: {
        users,
      },
    });
  },
  generateUser(data) {
    return ajax("admin/generate_user", "post", {
      data,
    });
  },
  getLanguages() {
    return ajax("languages", "get");
  },
  getSMTPConfig() {
    return ajax("admin/smtp", "get");
  },
  createSMTPConfig(data) {
    return ajax("admin/smtp", "post", {
      data,
    });
  },
  editSMTPConfig(data) {
    return ajax("admin/smtp", "put", {
      data,
    });
  },
  testSMTPConfig(email) {
    return ajax("admin/smtp_test", "post", {
      data: {
        email,
      },
    });
  },
  getWebsiteConfig() {
    return ajax("admin/website", "get");
  },
  editWebsiteConfig(data) {
    return ajax("admin/website", "post", {
      data,
    });
  },
  // New Course App APIs
  getJudgeServer() {
    return ajax("admin/judge_server", "get");
  },
  deleteJudgeServer(hostname) {
    return ajax("admin/judge_server", "delete", {
      params: {
        hostname: hostname,
      },
    });
  },
  updateJudgeServer(data) {
    return ajax("admin/judge_server", "put", {
      data,
    });
  },
  getInvalidTestCaseList() {
    return ajax("admin/prune_test_case", "get");
  },
  pruneTestCase(id) {
    return ajax("admin/prune_test_case", "delete", {
      params: {
        id,
      },
    });
  },
  createContest(data) {
    return ajax("admin/contest", "post", {
      data,
    });
  },
  getContest(id) {
    return ajax("admin/contest", "get", {
      params: {
        id,
      },
    });
  },
  editContest(data) {
    return ajax("admin/contest", "put", {
      data,
    });
  },
  getContestList(offset, limit, keyword) {
    let params = { paging: true, offset, limit };
    if (keyword) {
      params.keyword = keyword;
    }
    return ajax("admin/contest", "get", {
      params: params,
    });
  },
  getContestAnnouncementList(contestID) {
    return ajax("admin/contest/announcement", "get", {
      params: {
        contest_id: contestID,
      },
    });
  },
  createContestAnnouncement(data) {
    return ajax("admin/contest/announcement", "post", {
      data,
    });
  },
  deleteContestAnnouncement(id) {
    return ajax("admin/contest/announcement", "delete", {
      params: {
        id,
      },
    });
  },
  updateContestAnnouncement(data) {
    return ajax("admin/contest/announcement", "put", {
      data,
    });
  },
  getProblemTagList(params) {
    return ajax("problem/tags", "get", {
      params,
    });
  },
  getTestCaseDetail(problemId) {
    return ajax("admin/test_case/detail", "get", {
      params: {
        problem_id: problemId,
      },
    });
  },
  saveTestCaseDetail(data) {
    return ajax("admin/test_case/detail", "post", {
      data,
    });
  },
  compileSPJ(data) {
    return ajax("admin/compile_spj", "post", {
      data,
    });
  },
  createProblem(data) {
    return ajax("admin/problem", "post", {
      data,
    });
  },
  editProblem(data) {
    return ajax("admin/problem", "put", {
      data,
    });
  },
  deleteProblem(id) {
    return ajax("admin/problem", "delete", {
      params: {
        id,
      },
    });
  },
  getProblem(id) {
    return ajax("admin/problem", "get", {
      params: {
        id,
      },
    });
  },
  getProblemList(params) {
    params = utils.filterEmptyValue(params);
    return ajax("admin/problem", "get", {
      params,
    });
  },
  getContestProblemList(params) {
    params = utils.filterEmptyValue(params);
    return ajax("admin/contest/problem", "get", {
      params,
    });
  },
  getContestProblem(id) {
    return ajax("admin/contest/problem", "get", {
      params: {
        id,
      },
    });
  },
  createContestProblem(data) {
    return ajax("admin/contest/problem", "post", {
      data,
    });
  },
  editContestProblem(data) {
    return ajax("admin/contest/problem", "put", {
      data,
    });
  },
  deleteContestProblem(id) {
    return ajax("admin/contest/problem", "delete", {
      params: {
        id,
      },
    });
  },
  makeContestProblemPublic(data) {
    return ajax("admin/contest_problem/make_public", "post", {
      data,
    });
  },
  addProblemFromPublic(data) {
    return ajax("admin/contest/add_problem_from_public", "post", {
      data,
    });
  },
  getContestAnalytics(contestID) {
    return ajax("admin/analytics/contest_stats", "get", {
      params: {
        contest_id: contestID,
      },
    });
  },
  getContestDetail(contestID) {
    return ajax("admin/analytics/contest_detail", "get", {
      params: {
        contest_id: contestID,
      },
    });
  },
  getContestStatsBatch(contestIDs) {
    return ajax("admin/analytics/contest_stats_batch", "get", {
      params: {
        contest_ids: contestIDs.join(","),
      },
    });
  },
  getSubmissionList(offset, limit, params) {
    params.limit = limit;
    params.offset = offset;
    const url = params.contest_id ? "contest_submissions" : "submissions";
    return ajax(url, "get", {
      params,
    });
  },
  rejudgeSubmission(id) {
    return ajax("admin/submission/rejudge", "get", {
      params: {
        id,
      },
    });
  },
  removeContestUser(data) {
    return ajax("admin/contest/remove_user", "post", {
      data,
    });
  },
  reallowContestUser(data) {
    return ajax("admin/contest/reallow_user", "post", {
      data,
    });
  },
  getIntegrityAnomalies(params) {
    return ajax("admin/analytics/integrity_anomalies", "get", {
      params,
    });
  },
  checkSimilarity(data) {
    return ajax("admin/analytics/similarity_check", "post", {
      data,
    });
  },
  getClassHealth(params) {
    return ajax("admin/analytics/class_health", "get", {
      params,
    });
  },
  getUserMastery(userId) {
    return ajax("admin/analytics/user_mastery", "get", {
      params: {
        user_id: userId,
      },
    });
  },
  getAccessLogs(params) {
    return ajax("admin/analytics/access_logs", "get", {
      params,
    });
  },
  getAuditLogs(params) {
    return ajax("admin/analytics/audit_logs", "get", {
      params,
    });
  },
  getClassHealthStats(params) {
    return ajax("admin/analytics/class_health", "get", {
      params,
    });
  },
  getIntegrityDashboard(params) {
    return ajax("admin/analytics/integrity", "get", {
      params,
    });
  },
  checkSubmissionSimilarity(submissionId1, submissionId2) {
    return ajax("admin/analytics/check_similarity", "post", {
      data: {
        submission_id_1: submissionId1,
        submission_id_2: submissionId2,
      },
    });
  },
  getUserMasteryStats(userId) {
    return ajax("admin/user/mastery_stats", "get", {
      params: {
        id: userId,
      },
    });
  },
  getReleaseNotes() {
    return ajax("admin/versions", "get");
  },
  getDashboardInfo() {
    return ajax("admin/dashboard_info", "get");
  },
  getQueueHealth() {
    return ajax("admin/queue_health", "get");
  },
  getSessions() {
    return ajax("sessions", "get");
  },
  exportProblems(data) {
    return ajax("export_problem", "post", {
      data,
    });
  },
  // Time Extension APIs
  getTimeExtensions(contestId) {
    return ajax("admin/contest/time_extension", "get", {
      params: {
        contest_id: contestId,
      },
    });
  },
  grantTimeExtension(data) {
    return ajax("admin/contest/time_extension", "post", {
      data,
    });
  },
  deleteTimeExtension(contestId, extensionId) {
    return ajax("admin/contest/time_extension", "delete", {
      params: {
        contest_id: contestId,
        id: extensionId,
      },
    });
  },
  // Black Box APIs
  downloadBlackBox(contestId, format = "zip") {
    // For file downloads, we need to handle differently
    // Note: baseURL is already /api, so we don't include /api prefix here
    return axios({
      url: `admin/contest/blackbox?contest_id=${contestId}&format=${format}`,
      method: "GET",
      responseType: "blob",
    });
  },
  getNoidConfig() {
    return ajax("admin/noid/config", "get");
  },
  updateNoidConfig(data) {
    return ajax("admin/noid/config", "post", {
      data,
    });
  },
  getNoidOverrides() {
    return ajax("admin/noid/overrides", "get");
  },
  updateNoidOverride(data) {
    return ajax("admin/noid/overrides", "post", {
      data,
    });
  },
  deleteNoidOverride(id) {
    return ajax("admin/noid/overrides", "delete", {
      params: {
        id,
      },
    });
  },
  getNoidList(offset, limit) {
    return ajax("admin/noid/list", "get", {
      params: {
        offset,
        limit,
      },
    });
  },
  getProctorLogs(params) {
    return ajax("admin/analytics/proctor_logs", "get", {
      params,
    });
  },
  // Tenancy APIs
  getOrganizationList(offset, limit, keyword) {
    let params = { paging: true, offset, limit };
    if (keyword) {
      params.keyword = keyword;
    }
    return ajax("admin/organizations", "get", {
      params,
    });
  },
  getOrganization(id) {
    return ajax("admin/organizations", "get", {
      params: { id },
    });
  },
  createOrganization(data) {
    return ajax("admin/organizations", "post", {
      data,
    });
  },
  editOrganization(data) {
    return ajax("admin/organizations", "put", {
      data,
    });
  },
  deleteOrganization(id) {
    return ajax("admin/organizations", "delete", {
      params: { id },
    });
  },
  getBatchList(offset, limit, organization_id, keyword) {
    let params = { paging: true, offset, limit };
    if (organization_id) {
      params.organization_id = organization_id;
    }
    if (keyword) {
      params.keyword = keyword;
    }
    return ajax("admin/batches", "get", {
      params,
    });
  },
  getBatch(id) {
    return ajax("admin/batches", "get", {
      params: { id },
    });
  },
  createBatch(data) {
    return ajax("admin/batches", "post", {
      data,
    });
  },
  editBatch(data) {
    return ajax("admin/batches", "put", {
      data,
    });
  },
  deleteBatch(id) {
    return ajax("admin/batches", "delete", {
      params: { id },
    });
  },
  bulkUserCreate(data) {
    return ajax("admin/bulk_user_create", "post", {
      data,
    });
  },
  // Org Admin Management
  searchUsersForAdmin(keyword) {
    return ajax("admin/organizations/admins", "get", {
      params: { keyword },
    });
  },
  appointOrgAdmin(data) {
    return ajax("admin/organizations/admins", "post", {
      data,
    });
  },
  removeOrgAdmin(id) {
    return ajax("admin/organizations/admins", "delete", {
      params: { id },
    });
  },
  getOrgAdmins(organization_id) {
    return ajax("admin/organizations/admins/list", "get", {
      params: { organization_id },
    });
  },
  // Batch Admin Management
  searchUsersForBatchAdmin(keyword) {
    return ajax("admin/batches/admins", "get", {
      params: { keyword },
    });
  },
  appointBatchAdmin(data) {
    return ajax("admin/batches/admins", "post", {
      data,
    });
  },
  removeBatchAdmin(id) {
    return ajax("admin/batches/admins", "delete", {
      params: { id },
    });
  },
  getBatchAdmins(batch_id) {
    return ajax("admin/batches/admins/list", "get", {
      params: { batch_id },
    });
  },
  // Batch Detail APIs
  getBatchStudents(batch_id, offset, limit) {
    return ajax("admin/batches/students", "get", {
      params: { batch_id, offset, limit, paging: true },
    });
  },
  getBatchContests(batch_id) {
    return ajax("admin/batches/contests", "get", {
      params: { batch_id },
    });
  },

  // ═══ AI Viva System ═══
  vivaGetSubjects() { return ajax("viva/subjects", "get") },
  vivaCreateSubject(data) { return ajax("viva/subject", "post", { data }) },
  vivaGetDocuments(subjectId) { return ajax("viva/documents", "get", { params: { subject_id: subjectId } }) },
  vivaDeleteDocument(id) { return ajax("viva/document", "delete", { params: { id } }) },
  vivaGetVoiceProfile(subjectId) { return ajax("viva/voice_profile", "get", { params: { subject_id: subjectId } }) },
  vivaSaveVoiceProfile(data) { return ajax("viva/voice_profile", "post", { data }) },
  vivaDeleteVoiceProfile(id) { return ajax("viva/voice_profile", "delete", { params: { id } }) },
  vivaGetMentors() { return ajax("viva/voice_profile", "get") },
  vivaGetSessions() { return ajax("viva/sessions", "get") },
  vivaGetSession(id) { return ajax("viva/session", "get", { params: { id } }) },
  vivaCreateSession(data) { return ajax("viva/session", "post", { data }) },
  vivaUpdateSession(data) { return ajax("viva/session", "put", { data }) },
  vivaDeleteSession(id) { return ajax("viva/session", "delete", { params: { id } }) },
  vivaUpdateSessionStatus(id, status) { return ajax("viva/session/status", "patch", { params: { id }, data: { status } }) },
  vivaGetParticipants(sessionId) { return ajax("viva/participants", "get", { params: { session_id: sessionId } }) },
  vivaGetLeaderboard(sessionId) { return ajax("viva/leaderboard", "get", { params: { session_id: sessionId } }) },
  vivaGetDashboard() { return ajax("viva/dashboard", "get") },
  vivaBuildIndex(data) { return ajax("viva/build_index", "post", { data }) },
  vivaRegisterParticipant(sessionId) { return ajax("viva/participant", "post", { data: { session_id: sessionId } }) },
  vivaGetQuestion(participantId) { return ajax("viva/question", "get", { params: { participant_id: participantId } }) },
  vivaSubmitAnswer(data) { return ajax("viva/answer", "post", { data }) },
  vivaGetResult(participantId) { return ajax("viva/result", "get", { params: { participant_id: participantId } }) },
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
          // // 若后端返回为登录，则为session失效，应退出当前登录用户
          if (res.data.data.startsWith("Please login")) {
            router.push({ name: "login" });
          }
        } else {
          resolve(res);
          if (method !== "get") {
            Vue.prototype.$success("Succeeded");
          }
        }
      },
      (res) => {
        // API请求异常，一般为Server error 或 network error
        reject(res);
        Vue.prototype.$error(res.data.data);
      }
    );
  });
}

// ════════════════════════════════════════════
// AI Viva System APIs
// ════════════════════════════════════════════

// Student Report Card APIs
export const reportCardAPI = {
  // Search for students
  searchStudents(query) {
    return ajax("admin/report_card/search", "get", {
      params: { q: query },
    });
  },

  // Get comprehensive report card for a student
  getReportCard(username) {
    return ajax(`admin/report_card/${username}`, "get");
  },

  // Acknowledge a health alert
  acknowledgeAlert(alertId) {
    return ajax(`admin/report_card/alert/${alertId}/acknowledge`, "post");
  },
};
