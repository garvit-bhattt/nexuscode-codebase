class DiscussionWebSocket {
  constructor(discussionId) {
    this.discussionId = discussionId;
    this.ws = null;
    this.listeners = {
      vote_update: [],
      reply_created: [],
      thread_update: [],
    };
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect() {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/discussion/${this.discussionId}/`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      // console.log('[WebSocket] Connected to discussion:', this.discussionId)
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error("[WebSocket] Error parsing message:", error);
      }
    };

    this.ws.onerror = (error) => {
      // console.error('[WebSocket] Error:', error)
    };

    this.ws.onclose = () => {
      // console.log('[WebSocket] Disconnected')
      this.attemptReconnect();
    };
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;
      // console.log(`[WebSocket] Reconnecting in ${delay}ms... (Attempt ${this.reconnectAttempts})`)

      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      // console.error('[WebSocket] Max reconnection attempts reached')
    }
  }

  handleMessage(message) {
    const { type, data } = message;

    if (this.listeners[type]) {
      this.listeners[type].forEach((callback) => callback(data));
    }
  }

  on(eventType, callback) {
    if (this.listeners[eventType]) {
      this.listeners[eventType].push(callback);
    }
  }

  off(eventType, callback) {
    if (this.listeners[eventType]) {
      this.listeners[eventType] = this.listeners[eventType].filter(
        (cb) => cb !== callback
      );
    }
  }

  disconnect() {
    if (this.ws) {
      this.reconnectAttempts = this.maxReconnectAttempts; // Prevent reconnection
      this.ws.close();
      this.ws = null;
    }
  }
}

export default DiscussionWebSocket;
