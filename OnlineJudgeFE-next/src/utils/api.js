import axios from 'axios';

// Configure Axios defaults to map Django API contracts
const client = axios.create({
  baseURL: '/api',
  xsrfHeaderName: 'X-CSRFToken',
  xsrfCookieName: 'csrftoken',
  withCredentials: true,
});

// Helper wrapper to handle DRF's custom error envelope
// backend returns { error: string | null, data: any }
async function request(config) {
  try {
    const res = await client(config);
    if (res.data && res.data.error !== null) {
      throw new Error(res.data.data || res.data.error || 'Server validation error');
    }
    return res.data ? res.data.data : res;
  } catch (err) {
    // Propagate descriptive message
    const msg = err.response?.data?.data || err.message || 'Network request failed';
    throw new Error(msg);
  }
}

const api = {
  // Website Config
  getWebsiteConf() {
    return request({ url: 'website', method: 'get' });
  },

  // Auth Flow
  login(username, password) {
    return request({
      url: 'login',
      method: 'post',
      data: { username, password },
    });
  },

  logout() {
    return request({ url: 'logout', method: 'get' });
  },

  register(data) {
    return request({
      url: 'register',
      method: 'post',
      data,
    });
  },

  checkUsernameOrEmail(username, email) {
    return request({
      url: 'check_username_or_email',
      method: 'post',
      data: { username, email },
    });
  },

  getUserInfo(username) {
    return request({
      url: 'profile',
      method: 'get',
      params: { username },
    });
  },

  // Problems Exploration Flow
  getProblemList(offset, limit, searchParams = {}) {
    const params = {
      paging: true,
      offset,
      limit,
      ...searchParams,
    };
    return request({
      url: 'problem',
      method: 'get',
      params,
    });
  },

  getProblem(problemID) {
    return request({
      url: 'problem',
      method: 'get',
      params: { problem_id: problemID },
    });
  },

  pickone() {
    return request({ url: 'pickone', method: 'get' });
  },

  // Code Execution Flow
  submitCode(data) {
    return request({
      url: 'submission',
      method: 'post',
      data,
    });
  },

  runCode(data) {
    return request({
      url: 'code_run',
      method: 'post',
      data,
    });
  },

  getSubmission(id) {
    return request({
      url: 'submission',
      method: 'get',
      params: { id },
    });
  },

  getSubmissionList(offset, limit, params = {}) {
    return request({
      url: 'submissions',
      method: 'get',
      params: { limit, offset, ...params },
    });
  },

  getContestSubmissionList(offset, limit, contestId, params = {}) {
    return request({
      url: 'contest_submissions',
      method: 'get',
      params: { limit, offset, contest_id: contestId, ...params },
    });
  },

  getSubmissionHeatmap(username) {
    return request({
      url: 'submission_heatmap',
      method: 'get',
      params: { username },
    });
  },

  updateSubmission(data) {
    return request({
      url: 'submission',
      method: 'put',
      data,
    });
  },

  getAdminSubmissionList(offset, limit, params = {}) {
    const url = params.contest_id ? 'contest_submissions' : 'admin/submission';
    return request({
      url,
      method: 'get',
      params: { offset, limit, ...params },
    });
  },

  submissionRejudge(id) {
    return request({
      url: 'admin/submission/rejudge',
      method: 'get',
      params: { id },
    });
  },

  requeuePendingSubmissions(data = {}) {
    return request({
      url: 'admin/submission/requeue_pending',
      method: 'post',
      data,
    });
  },

  // Contests
  getContestList(offset, limit, searchParams = {}) {
    return request({
      url: 'contests',
      method: 'get',
      params: { offset, limit, ...searchParams },
    });
  },

  getContest(id) {
    return request({
      url: 'contest',
      method: 'get',
      params: { id },
    });
  },

  getContestProblemList(contestId) {
    return request({
      url: 'contest/problem',
      method: 'get',
      params: { contest_id: contestId },
    });
  },

  getContestProblem(problemID, contestID) {
    return request({
      url: 'contest/problem',
      method: 'get',
      params: { contest_id: contestID, problem_id: problemID },
    });
  },

  getContestUserAttempts() {
    return request({
      url: 'contest/user_attempts',
      method: 'get',
    });
  },

  startContest(contestId) {
    return request({
      url: 'contest/start',
      method: 'post',
      data: { contest_id: contestId },
    });
  },

  stopContest(attemptId) {
    return request({
      url: 'contest/stop',
      method: 'post',
      data: { attempt_id: attemptId },
    });
  },

  getContestRank(params) {
    return request({
      url: 'contest_rank',
      method: 'get',
      params,
    });
  },

  getContestAnnouncementList(contestId) {
    return request({
      url: 'contest/announcement',
      method: 'get',
      params: { contest_id: contestId },
    });
  },




  registerContest(contestId, email) {
    return request({
      url: 'contest/register',
      method: 'post',
      data: { contest_id: contestId, email }
    });
  },

  getRegisteredContestIds() {
    return request({
      url: 'contest/register',
      method: 'get',
    });
  },

  // Discussions
  getDiscussions(params = {}) {
    return request({ url: 'discussion/threads/', method: 'get', params });
  },

  getDiscussionThread(id) {
    return request({ url: `discussion/threads/${id}/`, method: 'get' });
  },

  createDiscussionThread(data) {
    return request({ url: 'discussion/threads/create/', method: 'post', data });
  },

  updateDiscussionThread(id, data) {
    return request({ url: `discussion/threads/${id}/`, method: 'put', data });
  },

  deleteDiscussionThread(id) {
    return request({ url: `discussion/threads/${id}/`, method: 'delete' });
  },

  createDiscussionReply(threadId, data) {
    return request({ url: `discussion/threads/${threadId}/replies/`, method: 'post', data });
  },

  updateDiscussionReply(id, data) {
    return request({ url: `discussion/replies/${id}/`, method: 'put', data });
  },

  deleteDiscussionReply(id) {
    return request({ url: `discussion/replies/${id}/`, method: 'delete' });
  },

  voteDiscussion(data) {
    return request({ url: 'discussion/vote/', method: 'post', data });
  },

  toggleBookmark(threadId) {
    return request({ url: `discussion/threads/${threadId}/bookmark/`, method: 'post' });
  },

  toggleSubscription(threadId) {
    return request({ url: `discussion/threads/${threadId}/subscribe/`, method: 'post' });
  },

  getUserReputation(userId) {
    return request({ url: `discussion/users/${userId}/reputation/`, method: 'get' });
  },

  getDiscussionTags() {
    return request({ url: 'discussion/tags/', method: 'get' });
  },


  // Admin Operations
  getAdminDashboardInfo() {
    return request({ url: 'admin/dashboard_info', method: 'get' });
  },

  getAdminProblems(offset, limit, params = {}) {
    return request({
      url: 'admin/problem',
      method: 'get',
      params: { offset, limit, ...params }
    });
  },

  getAdminProblem(id) {
    return request({
      url: 'admin/problem',
      method: 'get',
      params: { id }
    });
  },

  createAdminProblem(data) {
    return request({
      url: 'admin/problem',
      method: 'post',
      data
    });
  },

  updateAdminProblem(data) {
    return request({
      url: 'admin/problem',
      method: 'put',
      data
    });
  },

  deleteAdminProblem(id) {
    return request({
      url: 'admin/problem',
      method: 'delete',
      params: { id }
    });
  },

  getAdminJudgeServers() {
    return request({ url: 'admin/judge_server', method: 'get' });
  },

  deleteAdminJudgeServer(hostname) {
    return request({
      url: 'admin/judge_server',
      method: 'delete',
      params: { hostname }
    });
  },

  updateAdminJudgeServer(data) {
    return request({
      url: 'admin/judge_server',
      method: 'put',
      data
    });
  },

  compileSpj(data) {
    return request({
      url: 'admin/compile_spj',
      method: 'post',
      data
    });
  },

  getLanguages() {
    return request({ url: 'languages', method: 'get' });
  },

  getTestCaseDetail(problemId) {
    return request({
      url: 'admin/test_case/detail',
      method: 'get',
      params: { problem_id: problemId }
    });
  },

  saveTestCaseDetail(data) {
    return request({
      url: 'admin/test_case/detail',
      method: 'post',
      data
    });
  },

  getQueueHealth() {
    return request({ url: 'admin/queue_health', method: 'get' });
  },

  getSessions() {
    return request({ url: 'sessions', method: 'get' });
  },

  getAdminAuditLogs(params) {
    return request({
      url: 'admin/analytics/audit_logs',
      method: 'get',
      params
    });
  },

  // ═══ AI Viva System ═══
  vivaGetSubjects() { return request({ url: 'viva/subjects', method: 'get' }) },
  vivaCreateSubject(data) { return request({ url: 'viva/subject', method: 'post', data }) },
  vivaGetDocuments(subjectId) { return request({ url: 'viva/documents', method: 'get', params: { subject_id: subjectId } }) },
  vivaDeleteDocument(id) { return request({ url: 'viva/document', method: 'delete', params: { id } }) },
  vivaGetVoiceProfile(subjectId) { return request({ url: 'viva/voice_profile', method: 'get', params: { subject_id: subjectId } }) },
  vivaSaveVoiceProfile(data) { return request({ url: 'viva/voice_profile', method: 'post', data }) },
  vivaDeleteVoiceProfile(id) { return request({ url: 'viva/voice_profile', method: 'delete', params: { id } }) },
  vivaGetMentors() { return request({ url: 'viva/voice_profile', method: 'get' }) },
  vivaGetSessions() { return request({ url: 'viva/sessions', method: 'get' }) },
  vivaGetSession(id) { return request({ url: 'viva/session', method: 'get', params: { id } }) },
  vivaCreateSession(data) { return request({ url: 'viva/session', method: 'post', data }) },
  vivaUpdateSession(data) { return request({ url: 'viva/session', method: 'put', data }) },
  vivaDeleteSession(id) { return request({ url: 'viva/session', method: 'delete', params: { id } }) },
  vivaUpdateSessionStatus(id, status) { return request({ url: 'viva/session/status', method: 'patch', params: { id }, data: { status } }) },
  vivaGetParticipants(sessionId) { return request({ url: 'viva/participants', method: 'get', params: { session_id: sessionId } }) },
  vivaGetLeaderboard(sessionId) { return request({ url: 'viva/leaderboard', method: 'get', params: { session_id: sessionId } }) },
  vivaGetDashboard() { return request({ url: 'viva/dashboard', method: 'get' }) },
  vivaBuildIndex(data) { return request({ url: 'viva/build_index', method: 'post', data }) },
  vivaRegisterParticipant(sessionId) { return request({ url: 'viva/participant', method: 'post', data: { session_id: sessionId } }) },
  vivaGetQuestion(participantId) { return request({ url: 'viva/question', method: 'get', params: { participant_id: participantId } }) },
  vivaSubmitAnswer(data) { return request({ url: 'viva/answer', method: 'post', data }) },
  vivaGetResult(participantId) { return request({ url: 'viva/result', method: 'get', params: { participant_id: participantId } }) },

  // ═══ Notifications ═══
  getNotifications(offset, limit, params = {}) {
    return request({
      url: 'notification/',
      method: 'get',
      params: { offset, limit, ...params }
    });
  },
  getNotificationCount() {
    return request({
      url: 'notification/count/',
      method: 'get'
    });
  },
  markNotificationRead(notificationId, markAll = false) {
    return request({
      url: 'notification/mark-read/',
      method: 'post',
      data: { notification_id: notificationId, mark_all: markAll }
    });
  },
  markNotificationsSeen() {
    return request({
      url: 'notification/mark-seen/',
      method: 'post'
    });
  },
  deleteNotification(notificationId, deleteAllRead = false) {
    return request({
      url: 'notification/delete/',
      method: 'post',
      data: { notification_id: notificationId, delete_all_read: deleteAllRead }
    });
  },

  // ── DISCUSSION FORUM ─────────────────────────────────────────────────
  getDiscussions(params = {}) {
    return request({
      url: 'discussion/threads/',
      method: 'get',
      params
    });
  },
  getDiscussionThread(threadId) {
    return request({
      url: `discussion/threads/${threadId}/`,
      method: 'get'
    });
  },
  createDiscussionThread(data) {
    return request({
      url: 'discussion/threads/create/',
      method: 'post',
      data
    });
  },
  updateDiscussionThread(threadId, data) {
    return request({
      url: `discussion/threads/${threadId}/`,
      method: 'put',
      data
    });
  },
  deleteDiscussionThread(threadId) {
    return request({
      url: `discussion/threads/${threadId}/`,
      method: 'delete'
    });
  },
  createDiscussionReply(threadId, data) {
    return request({
      url: `discussion/threads/${threadId}/replies/`,
      method: 'post',
      data
    });
  },
  updateDiscussionReply(replyId, data) {
    return request({
      url: `discussion/replies/${replyId}/`,
      method: 'put',
      data
    });
  },
  deleteDiscussionReply(replyId) {
    return request({
      url: `discussion/replies/${replyId}/`,
      method: 'delete'
    });
  },
  voteDiscussion(data) {
    return request({
      url: 'discussion/vote/',
      method: 'post',
      data
    });
  },
  toggleBookmark(threadId) {
    return request({
      url: `discussion/threads/${threadId}/bookmark/`,
      method: 'post'
    });
  },
  toggleSubscription(threadId) {
    return request({
      url: `discussion/threads/${threadId}/subscribe/`,
      method: 'post'
    });
  },
  getDiscussionTags() {
    return request({
      url: 'discussion/tags/',
      method: 'get'
    });
  },
  getUserReputation(userId) {
    return request({
      url: `discussion/users/${userId}/reputation/`,
      method: 'get'
    });
  },

  // Admin User Management
  getAdminUserList(offset, limit, searchParams = {}) {
    return request({
      url: 'admin/user',
      method: 'get',
      params: { paging: true, offset, limit, ...searchParams }
    });
  },
  getAdminUser(id) {
    return request({
      url: 'admin/user',
      method: 'get',
      params: { id }
    });
  },
  editAdminUser(data) {
    return request({
      url: 'admin/user',
      method: 'put',
      data
    });
  },
  deleteAdminUsers(id) {
    return request({
      url: 'admin/user',
      method: 'delete',
      params: { id }
    });
  },
  importAdminUsers(users) {
    return request({
      url: 'admin/user',
      method: 'post',
      data: { users }
    });
  },
  generateAdminUsers(data) {
    return request({
      url: 'admin/generate_user',
      method: 'post',
      data
    });
  },

  // Admin Announcements CRUD
  getAdminAnnouncementList(offset, limit) {
    return request({
      url: 'admin/announcement',
      method: 'get',
      params: { paging: true, offset, limit }
    });
  },
  createAdminAnnouncement(data) {
    return request({
      url: 'admin/announcement',
      method: 'post',
      data
    });
  },
  updateAdminAnnouncement(data) {
    return request({
      url: 'admin/announcement',
      method: 'put',
      data
    });
  },
  deleteAdminAnnouncement(id) {
    return request({
      url: 'admin/announcement',
      method: 'delete',
      params: { id }
    });
  },

  // Admin Contests CRUD
  getAdminContestList(offset, limit, keyword = '') {
    const params = { paging: true, offset, limit };
    if (keyword) params.keyword = keyword;
    return request({
      url: 'admin/contest',
      method: 'get',
      params
    });
  },
  getAdminContest(id) {
    return request({
      url: 'admin/contest',
      method: 'get',
      params: { id }
    });
  },
  createAdminContest(data) {
    return request({
      url: 'admin/contest',
      method: 'post',
      data
    });
  },
  editAdminContest(data) {
    return request({
      url: 'admin/contest',
      method: 'put',
      data
    });
  },
  // Noid Management
  getNoidConfig() {
    return request({ url: 'admin/noid/config/', method: 'get' });
  },
  updateNoidConfig(data) {
    return request({ url: 'admin/noid/config/', method: 'post', data });
  },
  getNoidList(limit, offset) {
    return request({ url: 'admin/noid/list/', method: 'get', params: { limit, offset } });
  },
  getNoidProblemIdMap() {
    return request({ url: 'admin/noid/problem-id-map/', method: 'get' });
  },
  getNoidOverrides() {
    return request({ url: 'admin/noid/overrides/', method: 'get' });
  },
  createNoidOverride(data) {
    return request({ url: 'admin/noid/overrides/', method: 'post', data });
  },
  deleteNoidOverride(id) {
    return request({ url: 'admin/noid/overrides/', method: 'delete', params: { id } });
  },

  getAdminBatchList(offset, limit, organization_id = null, keyword = '') {
    const params = { paging: true, offset, limit };
    if (organization_id) params.organization_id = organization_id;
    if (keyword) params.keyword = keyword;
    return request({
      url: 'admin/batches',
      method: 'get',
      params
    });
  },
  getAdminBatch(id) {
    return request({
      url: 'admin/batches',
      method: 'get',
      params: { id },
    });
  },
  createAdminBatch(data) {
    return request({
      url: 'admin/batches',
      method: 'post',
      data,
    });
  },
  editAdminBatch(data) {
    return request({
      url: 'admin/batches',
      method: 'put',
      data,
    });
  },
  deleteAdminBatch(id) {
    return request({
      url: 'admin/batches',
      method: 'delete',
      params: { id },
    });
  },
  getAdminBatchAdmins(batch_id) {
    return request({
      url: 'admin/batches/admins/list',
      method: 'get',
      params: { batch_id },
    });
  },
  searchAdminBatchUsers(keyword) {
    return request({
      url: 'admin/batches/admins',
      method: 'get',
      params: { keyword },
    });
  },
  appointAdminBatchAdmin(data) {
    return request({
      url: 'admin/batches/admins',
      method: 'post',
      data,
    });
  },
  removeAdminBatchAdmin(id) {
    return request({
      url: 'admin/batches/admins',
      method: 'delete',
      params: { id },
    });
  },
  getAdminBatchStudents(batch_id, offset, limit) {
    return request({
      url: 'admin/batches/students',
      method: 'get',
      params: { batch_id, offset, limit, paging: true },
    });
  },
  getAdminBatchContests(batch_id) {
    return request({
      url: 'admin/batches/contests',
      method: 'get',
      params: { batch_id },
    });
  },

  // Organization Management (enhanced)
  getAdminOrganizationList(offset = 0, limit = 20, keyword = '') {
    const params = { paging: true, offset, limit };
    if (keyword) params.keyword = keyword;
    return request({
      url: 'admin/organizations',
      method: 'get',
      params,
    });
  },
  getAdminOrganization(id) {
    return request({
      url: 'admin/organizations',
      method: 'get',
      params: { id },
    });
  },
  createAdminOrganization(data) {
    return request({
      url: 'admin/organizations',
      method: 'post',
      data,
    });
  },
  editAdminOrganization(data) {
    return request({
      url: 'admin/organizations',
      method: 'put',
      data,
    });
  },
  deleteAdminOrganization(id) {
    return request({
      url: 'admin/organizations',
      method: 'delete',
      params: { id },
    });
  },

  // Admin Contest Problems
  getAdminContestProblemList(params) {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
    );
    return request({
      url: 'admin/contest/problem',
      method: 'get',
      params: clean,
    });
  },
  editAdminContestProblem(data) {
    return request({
      url: 'admin/contest/problem',
      method: 'put',
      data,
    });
  },
  deleteAdminContestProblem(id) {
    return request({
      url: 'admin/contest/problem',
      method: 'delete',
      params: { id },
    });
  },
  makeAdminContestProblemPublic(data) {
    return request({
      url: 'admin/contest_problem/make_public',
      method: 'post',
      data,
    });
  },
  addAdminProblemFromPublic(data) {
    return request({
      url: 'admin/contest/add_problem_from_public',
      method: 'post',
      data,
    });
  },

  // Admin Contest Announcements
  getAdminContestAnnouncementList(contestID) {
    return request({
      url: 'admin/contest/announcement',
      method: 'get',
      params: { contest_id: contestID },
    });
  },
  createAdminContestAnnouncement(data) {
    return request({
      url: 'admin/contest/announcement',
      method: 'post',
      data,
    });
  },
  updateAdminContestAnnouncement(data) {
    return request({
      url: 'admin/contest/announcement',
      method: 'put',
      data,
    });
  },
  deleteAdminContestAnnouncement(id) {
    return request({
      url: 'admin/contest/announcement',
      method: 'delete',
      params: { id },
    });
  },

  // Admin Contest Time Extensions
  getAdminTimeExtensions(contestId) {
    return request({
      url: 'admin/contest/time_extension',
      method: 'get',
      params: { contest_id: contestId },
    });
  },
  grantAdminTimeExtension(data) {
    return request({
      url: 'admin/contest/time_extension',
      method: 'post',
      data,
    });
  },
  deleteAdminTimeExtension(contestId, extensionId) {
    return request({
      url: 'admin/contest/time_extension',
      method: 'delete',
      params: { contest_id: contestId, id: extensionId },
    });
  },

  // Contest Black Box Download
  downloadAdminBlackBox(contestId, format = 'zip') {
    return client({
      url: `admin/contest/blackbox?contest_id=${contestId}&format=${format}`,
      method: 'get',
      responseType: 'blob',
    }).then(res => res.data);
  },

  // Contest User Management
  removeAdminContestUser(data) {
    return request({
      url: 'admin/contest/remove_user',
      method: 'post',
      data,
    });
  },
  reallowAdminContestUser(data) {
    return request({
      url: 'admin/contest/reallow_user',
      method: 'post',
      data,
    });
  },

  // Proctor Logs
  getAdminProctorLogs(params) {
    return request({
      url: 'admin/analytics/proctor_logs',
      method: 'get',
      params,
    });
  },

  // Contest Detail with Leaderboard
  getAdminContestDetail(contestID) {
    return request({
      url: 'admin/analytics/contest_detail',
      method: 'get',
      params: { contest_id: contestID },
    });
  },

  // Integrity Center
  getAdminIntegrityAnomalies(params) {
    return request({
      url: 'admin/analytics/integrity_anomalies',
      method: 'get',
      params,
    });
  },
  checkAdminSimilarity(data) {
    return request({
      url: 'admin/analytics/similarity_check',
      method: 'post',
      data,
    });
  },
  checkAdminSubmissionSimilarity(submissionId1, submissionId2) {
    return request({
      url: 'admin/analytics/check_similarity',
      method: 'post',
      data: {
        submission_id_1: submissionId1,
        submission_id_2: submissionId2,
      },
    });
  },
  getAdminIntegrityDashboard(params) {
    return request({
      url: 'admin/analytics/integrity',
      method: 'get',
      params,
    });
  },

  // Contest Analysis
  getAdminContestStatsBatch(contestIDs) {
    return request({
      url: 'admin/analytics/contest_stats_batch',
      method: 'get',
      params: {
        contest_ids: contestIDs.join(','),
      },
    });
  },
};

export default api;
