<template>
  <div class="sentinel-download-page pro-bg-glow">
    <div class="content-wrapper">
      <div class="brand-section">
        <div class="shield-logo">
          <Icon type="ios-shield" />
          <div class="logo-glow"></div>
        </div>
        <h1>Nexus-Sentinel</h1>
        <p class="subtitle">Mandatory Full-Lockdown Security Client</p>
      </div>

      <div class="features-grid">
        <div class="feature-card glass-panel">
          <Icon type="md-lock" />
          <h3>App-First Lockdown</h3>
          <p>Sentinel hosts the entire contest environment, preventing browser-based exploits.</p>
        </div>
        <div class="feature-card glass-panel">
          <Icon type="md-pulse" />
          <h3>System Scrubber</h3>
          <p>Forcefully terminates unauthorized background processes before the contest begins.</p>
        </div>
        <div class="feature-card glass-panel">
          <Icon type="md-fingerprint" />
          <h3>Hardware Integrity</h3>
          <p>Verifies machine state and prohibits virtual machines for high-stakes competition.</p>
        </div>
      </div>

      <div class="action-section">
        <div class="download-container glass-panel">
          <h2>Download Sentinel</h2>
          <p class="warning-text">Required for access to secure contest lobbies.</p>
          
          <div class="os-buttons">
            <button class="download-btn mac" @click="downloadSentinel('mac')">
              <Icon type="logo-apple" />
              <span>macOS (Sentinel v1)</span>
              <span class="tag x64">Native arm64 / x64</span>
            </button>
            <button class="download-btn win" @click="downloadSentinel('win')">
              <Icon type="logo-windows" />
              <span>Windows (Sentinel v1)</span>
              <span class="tag x64">Stable</span>
            </button>
            <button class="download-btn linux" disabled>
              <Icon type="logo-buffer" />
              <span>Linux (Sentinel v1)</span>
              <span class="tag">Beta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DownloadSentinel',
  methods: {
    downloadSentinel (os) {
      if (os === 'mac') {
        window.location.href = '/api/contest/sentinel_download/?os=mac&arch=arm64'
      } else if (os === 'win') {
        const title = 'Windows Sentinel Under Development'
        const content = 'The high-security Windows client is currently in the final stages of security audit. Please use the macOS client or contact your proctor.'
        this.$Notice.warning({ title, content })
      }
    }
  }
}
</script>

<style lang="less" scoped>
.sentinel-download-page {
  min-height: 100vh;
  background: #000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;
  font-family: 'Inter', -apple-system, sans-serif;
  color: #fff;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 600px;
    height: 600px;
    background: radial-gradient(circle, rgba(255, 107, 53, 0.05) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }

  .content-wrapper {
    max-width: 1000px;
    width: 100%;
    z-index: 10;
  }

  .brand-section {
    text-align: center;
    margin-bottom: 60px;

    .shield-logo {
      position: relative;
      display: inline-block;
      margin-bottom: 24px;
      
      i {
        font-size: 80px;
        color: #ff6b35;
        filter: drop-shadow(0 0 20px rgba(255, 107, 53, 0.4));
      }

      .logo-glow {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 120px;
        height: 120px;
        background: radial-gradient(circle, rgba(255, 107, 53, 0.2) 0%, transparent 70%);
        transform: translate(-50%, -50%);
        animation: logo-pulse 3s infinite ease-in-out;
      }
    }

    h1 {
      font-size: 56px;
      font-weight: 900;
      letter-spacing: -2px;
      margin-bottom: 12px;
      background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.5) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .subtitle {
      font-size: 18px;
      color: rgba(255, 255, 255, 0.5);
      letter-spacing: 2px;
      text-transform: uppercase;
    }
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 60px;
  }

  .glass-panel {
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(40px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 24px;
    padding: 32px;
    transition: all 0.3s ease;

    &:hover {
      border-color: rgba(255, 107, 53, 0.3);
      background: rgba(255, 107, 53, 0.02);
      transform: translateY(-5px);
    }
  }

  .feature-card {
    text-align: center;

    i {
      font-size: 32px;
      color: #ff6b35;
      margin-bottom: 20px;
    }

    h3 {
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 12px;
    }

    p {
      font-size: 14px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.6);
    }
  }

  .action-section {
    .download-container {
      max-width: 600px;
      margin: 0 auto;
      text-align: center;
      border-color: rgba(255, 255, 255, 0.1);

      h2 {
        font-size: 28px;
        font-weight: 800;
        margin-bottom: 8px;
      }

      .warning-text {
        font-size: 14px;
        color: #ff6b35;
        margin-bottom: 32px;
        font-weight: 600;
      }
    }
  }

  .os-buttons {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .download-btn {
    display: flex;
    align-items: center;
    padding: 16px 24px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
    position: relative;

    i {
      font-size: 24px;
      margin-right: 16px;
    }

    span {
      font-size: 16px;
      font-weight: 600;
    }

    .tag {
      margin-left: auto;
      font-size: 11px;
      padding: 4px 8px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 1px;

      &.x64 {
        background: rgba(255, 107, 53, 0.2);
        color: #ff6b35;
      }
    }

    &:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.1);
      border-color: #ff6b35;
      transform: scale(1.02);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

@keyframes logo-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.2; }
  50% { transform: translate(-50%, -50%) scale(1.5); opacity: 0.4; }
}

@media (max-width: 768px) {
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>
