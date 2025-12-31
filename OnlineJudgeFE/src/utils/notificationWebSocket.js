/**
 * WebSocket utility for real-time notifications
 */

class NotificationWebSocket {
  constructor () {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
    this.listeners = []
    this.isConnected = false
  }

  connect () {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return
    }

    var protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    var host = window.location.host
    var url = protocol + '//' + host + '/ws/notifications/'

    try {
      this.ws = new WebSocket(url)

      this.ws.onopen = this.handleOpen.bind(this)
      this.ws.onmessage = this.handleMessage.bind(this)
      this.ws.onclose = this.handleClose.bind(this)
      this.ws.onerror = this.handleError.bind(this)
    } catch (error) {
      console.error('WebSocket connection failed:', error)
    }
  }

  handleOpen () {
    console.log('Notification WebSocket connected')
    this.isConnected = true
    this.reconnectAttempts = 0
  }

  handleMessage (event) {
    try {
      var data = JSON.parse(event.data)
      
      // Notify all listeners
      this.listeners.forEach(function (listener) {
        listener(data)
      })
    } catch (error) {
      console.error('Error parsing notification:', error)
    }
  }

  handleClose (event) {
    console.log('Notification WebSocket closed:', event.code, event.reason)
    this.isConnected = false
    
    // Attempt to reconnect
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      var self = this
      setTimeout(function () {
        console.log('Attempting to reconnect... (' + self.reconnectAttempts + '/' + self.maxReconnectAttempts + ')')
        self.connect()
      }, this.reconnectDelay)
    }
  }

  handleError (error) {
    console.error('Notification WebSocket error:', error)
  }

  addListener (callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback)
    }
  }

  removeListener (callback) {
    var index = this.listeners.indexOf(callback)
    if (index > -1) {
      this.listeners.splice(index, 1)
    }
  }

  disconnect () {
    if (this.ws) {
      this.ws.close()
      this.ws = null
      this.isConnected = false
      this.reconnectAttempts = this.maxReconnectAttempts // Prevent reconnect
    }
  }

  send (data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }
}

// Singleton instance
var notificationWS = new NotificationWebSocket()

export default notificationWS
