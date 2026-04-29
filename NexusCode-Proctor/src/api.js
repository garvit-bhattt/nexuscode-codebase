import { fetch, CookieJar } from '@tauri-apps/plugin-http'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const cookieJar = await CookieJar.load()

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${BASE_URL}/${path}`
  
  // Standard NexusCode headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    connectTimeout: 30000,
    // Native cookie management
    cookieJar
  })

  const data = await response.json()
  
  // Standard NexusCode error handling
  if (data.error !== null) {
    throw data
  }
  
  return { data }
}

export default {
  // === Auth ===
  login(username, password) {
    return request('login', { method: 'POST', body: { username, password } })
  },

  logout() {
    return request('logout')
  },

  getUserInfo() {
    return request('profile')
  },

  // === Contest ===
  getContestList(offset = 0, limit = 50) {
    return request(`contests?offset=${offset}&limit=${limit}`)
  },

  getContest(id) {
    return request(`contest?id=${id}`)
  },

  contestStart(contestId) {
    return request('contest/start', { method: 'POST', body: { contest_id: contestId } })
  },

  contestStop(attemptId, payload = {}) {
    return request('contest/stop', { method: 'POST', body: { attempt_id: attemptId, ...payload } })
  },

  contestProctor(attemptId, payload = {}) {
    return request('contest/proctor', { method: 'POST', body: { attempt_id: attemptId, ...payload } })
  },

  contestHeartbeat(contestId, payload = {}) {
    return request('proctor/heartbeat', { method: 'POST', body: { contest_id: contestId, ...payload } })
  },

  getContestUserOverview(contestId) {
    return request(`contest/user_overview?contest_id=${contestId}`)
  },

  getContestRank(params) {
    const query = new URLSearchParams(params).toString()
    return request(`contest_rank?${query}`)
  },

  // === Problems ===
  getContestProblemList(contestId) {
    return request(`contest/problem?contest_id=${contestId}`)
  },

  getContestProblem(problemId, contestId) {
    return request(`contest/problem?problem_id=${problemId}&contest_id=${contestId}`)
  },

  // === Code ===
  getLanguages() {
    return request('languages')
  },

  submitCode(data) {
    return request('submission', { method: 'POST', body: data })
  },

  runCode(data) {
    return request('code_run', { method: 'POST', body: data })
  },

  getSubmissionList(offset, limit, params) {
    const query = new URLSearchParams({ ...params, offset, limit }).toString()
    return request(`submissions?${query}`)
  },

  getContestSubmissionList(offset, limit, params) {
    const query = new URLSearchParams({ ...params, offset, limit }).toString()
    return request(`contest_submissions?${query}`)
  },

  getSubmission(id) {
    return request(`submission?id=${id}`)
  },

  submissionExists(problemId, contestId = null) {
    let url = `submission_exists?problem_id=${problemId}`
    if (contestId) url += `&contest_id=${contestId}`
    return request(url)
  }
}
