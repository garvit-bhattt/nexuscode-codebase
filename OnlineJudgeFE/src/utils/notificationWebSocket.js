import Vue from 'vue'

class NotificationWebSocket {
  constructor () {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 5000
    this.isConnected = false
    this.listeners = []
  }

  connect () {
    if (this.isConnected) return

    // Use relative path to leverage the webpack-dev-server proxy
    // Browser will automatically use the current host and protocol
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const url = protocol + '//' + host + '/ws/notifications/'

    this.ws = new WebSocket(url)

    this.ws.onopen = this.handleOpen.bind(this)
    this.ws.onmessage = this.handleMessage.bind(this)
    this.ws.onclose = this.handleClose.bind(this)
    this.ws.onerror = this.handleError.bind(this)
  }

  addListener (callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback)
    }
  }

  removeListener (callback) {
    this.listeners = this.listeners.filter(l => l !== callback)
  }

  handleOpen () {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      console.log('Notification WebSocket connected')
    }
    this.isConnected = true
    this.reconnectAttempts = 0
  }

  handleMessage (event) {
    try {
      const data = JSON.parse(event.data)

      // Notify internal listeners (like NotificationBell.vue)
      this.listeners.forEach(listener => listener(data))

      // Global notification toast for generic messages
      if (data.type === 'notification') {
        Vue.prototype.$notify({
          title: data.title,
          message: data.message,
          type: 'info',
          duration: 5000
        })
      }
    } catch (e) {
      if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        console.error('Error parsing WebSocket message:', e)
      }
    }
  }

  handleClose (event) {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      console.log('Notification WebSocket closed:', event.code, event.reason)
    }
    this.isConnected = false

    // Attempt to reconnect
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      var self = this
      setTimeout(function () {
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
          console.log(
            'Attempting to reconnect... (' +
              self.reconnectAttempts +
              '/' +
              self.maxReconnectAttempts +
              ')'
          )
        }
        self.connect()
      }, this.reconnectDelay)
    }
  }

  handleError (error) {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      console.error('Notification WebSocket error:', error)
    }
  }

  close () {
    if (this.ws) {
      this.ws.close()
    }
  }
}

export default new NotificationWebSocket()
