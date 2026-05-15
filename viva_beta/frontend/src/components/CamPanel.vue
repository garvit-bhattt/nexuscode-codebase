<template>
  <div class="cam-panel">
    <div class="cam-buttons">
      <button class="btn" :class="cam1Active ? 'btn-cam-on' : 'btn-cam-off'" @click="toggleCam1">
        <span class="dot" :class="cam1Active ? 'dot-on' : 'dot-off'"></span>
        Camera 1{{ cam1Active ? ' — ON' : '' }}
      </button>
      <button class="btn" :class="cam2Active ? 'btn-cam-on' : 'btn-cam-off'" @click="toggleCam2">
        <span class="dot" :class="cam2Active ? 'dot-on' : 'dot-off'"></span>
        Camera 2{{ cam2Active ? ' — ON' : '' }}
      </button>
    </div>

    <div v-if="cam1Active" class="cam-feed">
      <video ref="cam1" autoplay playsinline muted class="cam-video"></video>
      <span class="cam-label">CAM 1 · WEBCAM</span>
    </div>

    <!-- IP Webcam connect modal -->
    <div v-if="showIpModal" class="qr-overlay" @click.self="cancelIpModal">
      <div class="qr-modal">
        <h3>📱 Connect IP Webcam</h3>
        <p class="hint">Enter your phone's IP Webcam address</p>
        <p class="hint" style="font-size:12px; color:#64748b;">Open IP Webcam app on phone → Start Server → use the IP shown</p>
        <div class="ip-input-row">
          <span class="ip-prefix">http://</span>
          <input
            ref="ipInput"
            v-model="ipWebcamAddr"
            class="ip-input"
            placeholder="10.110.157.214:8080"
            @keyup.enter="connectIpWebcam"
          />
        </div>
        <p class="hint" style="margin-top:8px; font-size:11px; color:#64748b;">
          Example: 10.110.157.214:8080
        </p>
        <div class="modal-actions">
          <button class="btn btn-cancel" @click="cancelIpModal">Cancel</button>
          <button class="btn btn-done" @click="connectIpWebcam">Connect</button>
        </div>
      </div>
    </div>

    <div v-if="cam2Active && !showIpModal" class="cam-feed" :class="{'cam-waiting': !cam2FramesReceived}">
      <img ref="cam2Img" class="cam-video" />
      <span class="cam-label">CAM 2 · IP WEBCAM</span>
      <div v-if="!cam2FramesReceived" class="cam-waiting-text">
        <span class="spinner"></span>
        Connecting to phone...
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CamPanel',
  props: {
    sessionId: { type: [String, Number], required: true }
  },
  data () {
    return {
      cam1Active: false,
      cam2Active: false,
      cam2FramesReceived: false,
      showIpModal: false,
      ipWebcamAddr: localStorage.getItem('ipwebcam_addr') || '',
      pollTimer: null,
      _cam1Stream: null
    }
  },
  computed: {
    ipWebcamSnapshotUrl () {
      if (!this.ipWebcamAddr) return ''
      const addr = this.ipWebcamAddr.replace(/^https?:\/\//, '').replace(/\/$/, '')
      return 'http://' + addr + '/shot.jpg'
    }
  },
  methods: {
    async toggleCam1 () {
      if (this.cam1Active) {
        this.stopCam1()
      } else {
        this.cam1Active = true
        await this.$nextTick()
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
          this.$refs.cam1.srcObject = stream
          this._cam1Stream = stream
        } catch (e) {
          this.cam1Active = false
          alert('Camera 1 failed: ' + e.message)
        }
      }
    },
    stopCam1 () {
      if (this._cam1Stream) {
        this._cam1Stream.getTracks().forEach(t => t.stop())
        this._cam1Stream = null
      }
      this.cam1Active = false
    },
    toggleCam2 () {
      if (this.cam2Active) {
        this.stopCam2()
      } else {
        this.showIpModal = true
        this.$nextTick(() => {
          if (this.$refs.ipInput) this.$refs.ipInput.focus()
        })
      }
    },
    cancelIpModal () {
      this.showIpModal = false
    },
    connectIpWebcam () {
      if (!this.ipWebcamAddr.trim()) {
        alert('Please enter the IP Webcam address (e.g., 10.110.157.214:8080)')
        return
      }
      localStorage.setItem('ipwebcam_addr', this.ipWebcamAddr.trim())
      this.showIpModal = false
      this.cam2Active = true
      this.pollIpWebcam()
    },
    pollIpWebcam () {
      const poll = () => {
        if (!this.cam2Active) return
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          if (this.$refs.cam2Img) {
            this.$refs.cam2Img.src = img.src
            this.cam2FramesReceived = true
          }
        }
        img.onerror = () => {
          // Still poll even on error — phone might reconnect
        }
        // Append timestamp to bypass cache
        img.src = this.ipWebcamSnapshotUrl + '?t=' + Date.now()
        this.pollTimer = setTimeout(poll, 500)
      }
      poll()
    },
    stopCam2 () {
      this.cam2Active = false
      this.cam2FramesReceived = false
      if (this.pollTimer) {
        clearTimeout(this.pollTimer)
        this.pollTimer = null
      }
      if (this.$refs.cam2Img) {
        this.$refs.cam2Img.src = ''
      }
    }
  },
  beforeDestroy () {
    this.stopCam1()
    this.stopCam2()
  }
}
</script>

<style scoped>
.cam-panel {
  position: fixed;
  bottom: 16px;
  right: 16px;
  z-index: 999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}
.cam-buttons {
  display: flex;
  gap: 8px;
}
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}
.btn-cam-off { background: #1a1a1a; color: #94a3b8; border-color: #333; }
.btn-cam-on { background: #064e3b; color: #22c55e; border-color: #22c55e; }
.btn-done {
  background: #22c55e;
  color: #000;
  margin-top: 16px;
}
.dot {
  width: 8px; height: 8px; border-radius: 50%;
  display: inline-block;
}
.dot-off { background: #64748b; }
.dot-on { background: #22c55e; animation: pulse 1.5s infinite; }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
.cam-feed {
  width: 180px;
  height: 135px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  border: 2px solid #22c55e;
  background: #000;
}
.cam-waiting {
  border-color: #fbbf24;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cam-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cam-label {
  position: absolute;
  top: 4px;
  left: 4px;
  background: rgba(0,0,0,0.7);
  color: #22c55e;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}
.cam-waiting-text {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  color: #fbbf24;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.spinner {
  width: 10px;
  height: 10px;
  border: 2px solid #fbbf24;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.qr-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.qr-modal {
  background: #121212;
  padding: 32px;
  border-radius: 16px;
  text-align: center;
  border: 1px solid #333;
}
.qr-modal h3 { color: #fff; margin-bottom: 4px; font-size: 18px; }
.hint { color: #94a3b8; font-size: 14px; margin-bottom: 16px; }
.ip-input-row {
  display: flex;
  align-items: center;
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 4px 12px;
  margin-top: 8px;
}
.ip-prefix {
  color: #64748b;
  font-size: 14px;
  font-family: monospace;
}
.ip-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 16px;
  font-family: monospace;
  padding: 8px 4px;
}
.ip-input::placeholder { color: #475569; }
.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 16px;
}
.btn-cancel {
  background: #1a1a1a;
  color: #94a3b8;
  border-color: #333;
}
</style>
