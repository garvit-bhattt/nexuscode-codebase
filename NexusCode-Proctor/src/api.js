import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
})

// Response interceptor — unwrap standard NexusCode API responses
http.interceptors.response.use(
  res => {
    if (res.data.error !== null) {
      return Promise.reject(res.data)
    }
    return res
  },
  err => Promise.reject(err)
)

export default {
  // === Auth ===
  login(username, password) {
    return http.post('login', { username, password })
  },

  logout() {
    return http.get('logout')
  },

  getUserInfo() {
    return http.get('profile')
  },

  // === Contest ===
  getContestList(offset = 0, limit = 50) {
    return http.get('contests', { params: { offset, limit } })
  },

  getContest(id) {
    return http.get('contest', { params: { id } })
  },

  contestStart(contestId) {
    return http.post('contest/start', { contest_id: contestId })
  },

  contestStop(attemptId, payload = {}) {
    return http.post('contest/stop', { attempt_id: attemptId, ...payload })
  },

  contestProctor(attemptId, payload = {}) {
    return http.post('contest/proctor', { attempt_id: attemptId, ...payload })
  },

  contestHeartbeat(contestId, payload = {}) {
    return http.post('proctor/heartbeat', { contest_id: contestId, ...payload })
  },

  getContestUserOverview(contestId) {
    return http.get('contest/user_overview', { params: { contest_id: contestId } })
  },

  getContestRank(params) {
    return http.get('contest_rank', { params })
  },

  // === Problems ===
  getContestProblemList(contestId) {
    return http.get('contest/problem', { params: { contest_id: contestId } })
  },

  getContestProblem(problemId, contestId) {
    return http.get('contest/problem', { params: { problem_id: problemId, contest_id: contestId } })
  },

  // === Code ===
  getLanguages() {
    return http.get('languages')
  },

  submitCode(data) {
    return http.post('submission', data)
  },

  runCode(data) {
    return http.post('code_run', data)
  },

  getSubmissionList(offset, limit, params) {
    return http.get('submissions', { params: { ...params, offset, limit } })
  },

  getContestSubmissionList(offset, limit, params) {
    return http.get('contest_submissions', { params: { ...params, offset, limit } })
  },

  getSubmission(id) {
    return http.get('submission', { params: { id } })
  },

  submissionExists(problemId, contestId = null) {
    const params = { problem_id: problemId }
    if (contestId) params.contest_id = contestId
    return http.get('submission_exists', { params })
  }
}
