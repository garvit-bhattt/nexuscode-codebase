<template>
  <div class="universal-status">
    <div class="status-left">
      <div v-if="booting" class="boot-status">
        <Icon type="ios-loading" class="ivu-load-loop spinner" />
        <span>{{ bootMessage }}</span>
      </div>
      <div v-else class="ready-status">
        <div class="dot pulse green"></div>
        <span>Ready</span>
      </div>
    </div>

    <div class="status-center">
      <div v-if="testResults" class="test-badges">
        <div class="badge passed">
          <Icon type="md-checkmark-circle" />
          <span>{{ testResults.passed }} Passed</span>
        </div>
        <div class="badge failed" v-if="testResults.failed > 0">
          <Icon type="md-close-circle" />
          <span>{{ testResults.failed }} Failed</span>
        </div>
      </div>
      <div v-else class="test-idle">
        No tests running
      </div>
    </div>

    <div class="status-right">
      <div class="engine-badge luxe">
        <Icon type="md-cube" />
        <span>{{ engineName }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'UniversalStatus',
  props: {
    booting: { type: Boolean, default: false },
    bootMessage: { type: String, default: 'Initializing...' },
    testResults: { type: Object, default: null },
    engineName: { type: String, default: 'NEXUS_ENGINE' }
  }
}
</script>

<style scoped lang="less">
.universal-status {
  height: 28px;
  background: rgba(255, 255, 255, 0.05);
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  font-size: 11px;
  font-weight: 500;
  user-select: none;
  
  .status-left {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .boot-status {
      display: flex;
      align-items: center;
      gap: 8px;
      color: rgba(255, 255, 255, 0.5);
      .spinner { font-size: 14px; animation: ivu-load-loop 1s linear infinite; }
    }

    .ready-status {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #10b981;
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        &.green { background: #10b981; }
        &.pulse { animation: pulse-green 2s infinite; }
      }
    }
  }

  .status-center {
    flex: 1;
    display: flex;
    justify-content: center;
    
    .test-badges {
      display: flex;
      gap: 12px;
      .badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 8px;
        border-radius: 12px;
        font-weight: 700;
        letter-spacing: 0.02em;

        &.passed { 
          background: rgba(16, 185, 129, 0.15); 
          color: #34d399;
          border: var(--nexus-border-width) solid rgba(16, 185, 129, 0.3);
        }
        &.failed { 
          background: rgba(244, 63, 94, 0.15); 
          color: #fb7185;
          border: var(--nexus-border-width) solid rgba(244, 63, 94, 0.3);
        }
      }
    }

    .test-idle { color: rgba(255, 255, 255, 0.2); font-style: italic; }
  }

  .status-right {
    .engine-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 2px 8px;
      background: rgba(255, 255, 255, 0.05);
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      color: rgba(255, 255, 255, 0.6);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      
      &.luxe {
        background: linear-gradient(90deg, rgba(99, 102, 241, 0.1), rgba(244, 63, 94, 0.1));
        border-color: rgba(99, 102, 241, 0.2);
        color: #818cf8;
      }
    }
  }
}

@keyframes pulse-green {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}
</style>
