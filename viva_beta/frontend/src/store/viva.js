import vivaApi from '@/api/viva'

const state = {
  subjects: [],
  currentSubject: null,
  sessions: [],
  currentSession: null,
  documents: [],
  participants: [],
  currentParticipant: null,
  currentQuestion: null,
  vivaInProgress: false,
  vivaComplete: false,
  result: null,
  dashboard: null,
  leaderboard: []
}

const getters = {
  subjects: state => state.subjects,
  currentSubject: state => state.currentSubject,
  sessions: state => state.sessions,
  currentSession: state => state.currentSession,
  documents: state => state.documents,
  participants: state => state.participants,
  currentParticipant: state => state.currentParticipant,
  currentQuestion: state => state.currentQuestion,
  vivaInProgress: state => state.vivaInProgress,
  vivaComplete: state => state.vivaComplete,
  result: state => state.result,
  dashboard: state => state.dashboard,
  leaderboard: state => state.leaderboard
}

const mutations = {
  SET_SUBJECTS (state, subjects) {
    state.subjects = subjects
  },
  SET_CURRENT_SUBJECT (state, subject) {
    state.currentSubject = subject
  },
  SET_SESSIONS (state, sessions) {
    state.sessions = sessions
  },
  SET_CURRENT_SESSION (state, session) {
    state.currentSession = session
  },
  SET_DOCUMENTS (state, documents) {
    state.documents = documents
  },
  SET_PARTICIPANTS (state, participants) {
    state.participants = participants
  },
  SET_CURRENT_PARTICIPANT (state, participant) {
    state.currentParticipant = participant
  },
  SET_CURRENT_QUESTION (state, question) {
    state.currentQuestion = question
  },
  SET_VIVA_IN_PROGRESS (state, val) {
    state.vivaInProgress = val
  },
  SET_VIVA_COMPLETE (state, val) {
    state.vivaComplete = val
  },
  SET_RESULT (state, result) {
    state.result = result
  },
  SET_DASHBOARD (state, dashboard) {
    state.dashboard = dashboard
  },
  SET_LEADERBOARD (state, leaderboard) {
    state.leaderboard = leaderboard
  }
}

const actions = {
  async fetchSubjects ({ commit }) {
    const res = await vivaApi.getSubjects()
    if (res.error === null) {
      commit('SET_SUBJECTS', res.data)
    }
  },
  async fetchSubject ({ commit }, id) {
    const res = await vivaApi.getSubject(id)
    if (res.error === null) {
      commit('SET_CURRENT_SUBJECT', res.data)
    }
  },
  async createSubject ({ commit }, data) {
    const res = await vivaApi.createSubject(data)
    if (res.error === null) {
      commit('SET_CURRENT_SUBJECT', res.data)
    }
    return res
  },
  async fetchDocuments ({ commit }, subjectId) {
    const res = await vivaApi.getDocuments(subjectId)
    if (res.error === null) {
      commit('SET_DOCUMENTS', res.data)
    }
  },
  async uploadDocument ({ commit }, formData) {
    return await vivaApi.uploadDocument(formData)
  },
  async fetchSessions ({ commit }) {
    const res = await vivaApi.getSessions()
    if (res.error === null) {
      commit('SET_SESSIONS', res.data)
    }
  },
  async fetchSession ({ commit }, id) {
    const res = await vivaApi.getSession(id)
    if (res.error === null) {
      commit('SET_CURRENT_SESSION', res.data)
    }
  },
  async createSession ({ commit }, data) {
    return await vivaApi.createSession(data)
  },
  async updateSessionStatus ({ commit }, { id, status }) {
    const res = await vivaApi.updateSessionStatus(id, status)
    if (res.error === null) {
      commit('SET_CURRENT_SESSION', res.data)
    }
  },
  async startViva ({ commit }, sessionId) {
    const res = await vivaApi.startViva(sessionId)
    if (res.error === null) {
      commit('SET_CURRENT_PARTICIPANT', { id: res.data.participant_id })
      commit('SET_VIVA_IN_PROGRESS', true)
      commit('SET_VIVA_COMPLETE', false)
    }
    return res
  },
  async fetchCurrentQuestion ({ commit }, participantId) {
    const res = await vivaApi.getCurrentQuestion(participantId)
    if (res.error === null) {
      commit('SET_CURRENT_QUESTION', res.data)
      if (res.data.status === 'completed') {
        commit('SET_VIVA_IN_PROGRESS', false)
        commit('SET_VIVA_COMPLETE', true)
      }
    }
    return res
  },
  async submitAnswer ({ commit }, data) {
    return await vivaApi.submitAnswer(data)
  },
  async fetchResult ({ commit }, participantId) {
    const res = await vivaApi.getResult(participantId)
    if (res.error === null) {
      commit('SET_RESULT', res.data)
    }
    return res
  },
  async fetchDashboard ({ commit }) {
    const res = await vivaApi.getDashboard()
    if (res.error === null) {
      commit('SET_DASHBOARD', res.data)
    }
  },
  async fetchLeaderboard ({ commit }, sessionId) {
    const res = await vivaApi.getLeaderboard(sessionId)
    if (res.error === null) {
      commit('SET_LEADERBOARD', res.data)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
