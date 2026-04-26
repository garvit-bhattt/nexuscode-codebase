const DEFAULT_JITSI_DOMAIN = 'meet.jit.si'

const SCRIPT_CACHE = {}

function createScript(domain) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.defer = true
    script.src = `https://${domain}/external_api.js`
    script.dataset.jitsiDomain = domain
    script.onload = () => {
      if (window.JitsiMeetExternalAPI) {
        resolve(window.JitsiMeetExternalAPI)
        return
      }

      reject(new Error('Jitsi external API loaded but the global API is not available.'))
    }
    script.onerror = () => {
      reject(new Error(`Unable to load Jitsi from ${domain}.`))
    }

    document.head.appendChild(script)
  })
}

export function loadJitsiExternalApi(domain = DEFAULT_JITSI_DOMAIN) {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Jitsi can only be loaded in the browser.'))
  }

  if (window.JitsiMeetExternalAPI) {
    return Promise.resolve(window.JitsiMeetExternalAPI)
  }

  const safeDomain = domain || DEFAULT_JITSI_DOMAIN

  if (!SCRIPT_CACHE[safeDomain]) {
    SCRIPT_CACHE[safeDomain] = createScript(safeDomain)
  }

  return SCRIPT_CACHE[safeDomain]
}

export function createJitsiOptions(session, parentNode, displayName) {
  const height = parentNode && parentNode.clientHeight ? `${parentNode.clientHeight}px` : '640px'

  return {
    roomName: session.roomName,
    parentNode,
    width: '100%',
    height,
    subject: session.title,
    userInfo: {
      displayName: displayName || 'Nexus Student'
    },
    configOverwrite: {
      prejoinPageEnabled: false,
      startWithAudioMuted: true,
      startWithVideoMuted: true,
      disableDeepLinking: true,
      enableWelcomePage: false,
      disableInviteFunctions: true,
      disableModeratorIndicator: true,
      toolbarButtons: [
        'microphone',
        'camera',
        'chat',
        'desktop',
        'tileview',
        'fullscreen',
        'hangup'
      ]
    },
    interfaceConfigOverwrite: {
      DEFAULT_REMOTE_DISPLAY_NAME: 'Participant',
      SHOW_JITSI_WATERMARK: false,
      SHOW_WATERMARK_FOR_GUESTS: false,
      TOOLBAR_BUTTONS: [
        'microphone',
        'camera',
        'chat',
        'desktop',
        'tileview',
        'fullscreen',
        'hangup'
      ]
    }
  }
}

export async function createConferenceApi(session, parentNode, displayName) {
  const JitsiApi = await loadJitsiExternalApi(session.domain)
  return new JitsiApi(session.domain, createJitsiOptions(session, parentNode, displayName))
}