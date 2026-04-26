const DEFAULT_CONFERENCE_SESSION = {
  id: 'nexuscode-live-session',
  title: 'Week 03 - Binary Search and Monotonic Patterns',
  roomName: 'nexuscode-dsa-week-03',
  domain: 'meet.jit.si',
  mentor: 'Arjun Sharma',
  time: 'Today, 7:00 PM - 8:30 PM',
  status: 'Live now',
  description: 'A dedicated Jitsi-backed conferencing room for live classes.',
  joinUrl: null,
  agenda: [
    {
      title: 'Warm-up and recap',
      detail: 'Review the last class mistakes and set up the live coding flow.'
    },
    {
      title: 'Binary search coding',
      detail: 'Implement the core patterns with mentor narration and checkpoints.'
    },
    {
      title: 'Q&A and wrap-up',
      detail: 'Capture doubts, pin answers, and assign the recap task.'
    }
  ],
  participants: [
    {
      name: 'Arjun Sharma',
      role: 'Host'
    },
    {
      name: 'Aanya',
      role: 'TA'
    },
    {
      name: 'Rahul',
      role: 'TA'
    }
  ]
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function parseList(value) {
  if (!value) {
    return undefined
  }

  if (Array.isArray(value)) {
    return value
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed
      }
    } catch (error) {
      return undefined
    }
  }

  return undefined
}

export function buildConferenceJoinUrl(domain, roomName) {
  const safeDomain = domain || DEFAULT_CONFERENCE_SESSION.domain
  const safeRoomName = roomName || DEFAULT_CONFERENCE_SESSION.roomName

  return `https://${safeDomain}/${encodeURIComponent(safeRoomName)}`
}

export function normalizeConferenceSession(value) {
  const normalized = clone(DEFAULT_CONFERENCE_SESSION)

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    normalized.joinUrl = buildConferenceJoinUrl(normalized.domain, normalized.roomName)
    return normalized
  }

  Object.keys(value).forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(normalized, key) && value[key] !== undefined && value[key] !== null) {
      normalized[key] = clone(value[key])
    }
  })

  const agenda = parseList(value.agenda)
  if (agenda) {
    normalized.agenda = agenda
  }

  const participants = parseList(value.participants)
  if (participants) {
    normalized.participants = participants
  }

  normalized.domain = value.domain || normalized.domain
  normalized.roomName = value.roomName || value.room || normalized.roomName
  normalized.title = value.title || normalized.title
  normalized.mentor = value.mentor || normalized.mentor
  normalized.time = value.time || normalized.time
  normalized.status = value.status || normalized.status
  normalized.description = value.description || normalized.description
  normalized.joinUrl = value.joinUrl || buildConferenceJoinUrl(normalized.domain, normalized.roomName)

  return normalized
}

export function buildConferenceSessionFromRoute(route) {
  const params = route && route.params ? route.params : {}
  const query = route && route.query ? route.query : {}

  return normalizeConferenceSession({
    id: params.roomId || query.id,
    title: query.title,
    roomName: query.roomName || query.room,
    mentor: query.mentor,
    domain: query.domain,
    time: query.time,
    status: query.status,
    description: query.description,
    joinUrl: query.joinUrl,
    agenda: query.agenda,
    participants: query.participants
  })
}