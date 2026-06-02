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

  getSubmissionHeatmap(username) {
    return request({
      url: 'submission_heatmap',
      method: 'get',
      params: { username },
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

  // Discussions
  getDiscussions(params = {}) {
    return request({ url: 'discussion', method: 'get', params });
  },

  getDiscussionThread(id) {
    return request({ url: `discussion/threads/${id}/`, method: 'get' });
  },

  createDiscussionThread(data) {
    return request({ url: 'discussion/threads/create/', method: 'post', data });
  },
};

export default api;
