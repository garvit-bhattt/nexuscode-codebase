import ajax from '@/utils/ajax'

export default {
  // Subjects
  getSubjects () {
    return ajax.get('/viva/subjects/')
  },
  getSubject (id) {
    return ajax.get('/viva/subject/', { params: { id } })
  },
  createSubject (data) {
    return ajax.post('/viva/subject/', data)
  },

  // Documents
  getDocuments (subjectId) {
    return ajax.get('/viva/documents/', { params: { subject_id: subjectId } })
  },
  uploadDocument (formData) {
    return ajax.post('/viva/document/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // Voice Profile
  getVoiceProfile (subjectId) {
    return ajax.get('/viva/voice_profile/', { params: { subject_id: subjectId } })
  },
  saveVoiceProfile (data) {
    return ajax.post('/viva/voice_profile/', data)
  },

  // Sessions
  getSessions () {
    return ajax.get('/viva/sessions/')
  },
  getSession (id) {
    return ajax.get('/viva/session/', { params: { id } })
  },
  createSession (data) {
    return ajax.post('/viva/session/', data)
  },
  updateSessionStatus (id, status) {
    return ajax.patch('/viva/session/status/', { status }, { params: { id } })
  },

  // Participants
  getParticipants (sessionId) {
    return ajax.get('/viva/participants/', { params: { session_id: sessionId } })
  },
  startViva (sessionId) {
    return ajax.post('/viva/participant/', { session_id: sessionId })
  },

  // Questions & Answers
  getCurrentQuestion (participantId) {
    return ajax.get('/viva/question/', { params: { participant_id: participantId } })
  },
  submitAnswer (data) {
    return ajax.post('/viva/answer/', data)
  },

  // Results
  getResult (participantId) {
    return ajax.get('/viva/result/', { params: { participant_id: participantId } })
  },
  getSessionResult (sessionId) {
    return ajax.get('/viva/result/', { params: { session_id: sessionId } })
  },

  // Dashboard
  getDashboard () {
    return ajax.get('/viva/dashboard/')
  },
  getLeaderboard (sessionId) {
    return ajax.get('/viva/leaderboard/', { params: { session_id: sessionId } })
  }
}
