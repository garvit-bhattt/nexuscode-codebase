const clone = (value) => JSON.parse(JSON.stringify(value));

export function defaultCourseConfig() {
  return {
    course: {
      title: '',
      subtitle: '',
      mentor: '',
      batch: '',
      level: '',
      price: '',
      paymentStatus: '',
      approvalStatus: '',
      progress: 0,
      students: 0,
      recordings: 0,
      doubts: 0
    },
    nextSession: {
      title: 'No upcoming sessions',
      time: 'TBD',
      format: '',
      room: '',
      status: '',
      attendance: '',
      joinUrl: null
    },
    heroTags: [],
    stats: [
      { label: 'Attendance rate', value: '—', note: 'No data yet' },
      { label: 'Open assignments', value: '0', note: '' },
      { label: 'Published recordings', value: '0', note: '' },
      { label: 'Open doubts', value: '0', note: '' }
    ],
    overviewHighlights: [],
    liveAgenda: [],
    recordings: [],
    notes: [],
    assignments: [],
    discussionThreads: [],
    scheduleSessions: [],
    staff: [],
    coupon: {
      code: '',
      discount: '',
      scope: '',
      usage: ''
    },
    approvalChecklist: []
  }
}

function normalizeValue(defaultValue, currentValue) {
  if (Array.isArray(defaultValue)) {
    if (Array.isArray(currentValue)) {
      return clone(currentValue)
    }
    return clone(defaultValue)
  }

  if (defaultValue && typeof defaultValue === 'object') {
    const normalized = clone(defaultValue)
    if (currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue)) {
      Object.keys(currentValue).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(defaultValue, key)) {
          normalized[key] = normalizeValue(defaultValue[key], currentValue[key])
        } else {
          normalized[key] = clone(currentValue[key])
        }
      })
    }
    return normalized
  }

  if (currentValue === undefined || currentValue === null) {
    return defaultValue
  }

  return clone(currentValue)
}

export function normalizeCourseConfig(value) {
  const defaults = defaultCourseConfig()
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return defaults
  }
  const normalized = normalizeValue(defaults, value)
  normalized.heroTags = Array.isArray(normalized.heroTags) ? normalized.heroTags : []
  return normalized
}

export function getAdvancedCourseSections(config) {
  const normalized = normalizeCourseConfig(config)
  return {
    stats: normalized.stats,
    overviewHighlights: normalized.overviewHighlights,
    liveAgenda: normalized.liveAgenda,
    recordings: normalized.recordings,
    notes: normalized.notes,
    assignments: normalized.assignments,
    discussionThreads: normalized.discussionThreads,
    scheduleSessions: normalized.scheduleSessions,
    staff: normalized.staff,
    approvalChecklist: normalized.approvalChecklist
  }
}
