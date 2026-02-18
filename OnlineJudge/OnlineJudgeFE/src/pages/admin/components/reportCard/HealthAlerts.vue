<template>
  <div v-if="alerts.length > 0" class="health-alerts-panel">
    <h3><i class="el-icon-fa-exclamation-triangle"></i> Health Alerts</h3>
    <el-alert
      v-for="alert in alerts"
      :key="alert.id"
      :title="alert.message"
      :type="alertType(alert.severity)"
      :closable="false"
      show-icon
      style="margin-bottom: 10px"
    >
      <template #default>
        <el-button size="small" @click="$emit('acknowledge', alert.id)">
          Acknowledge
        </el-button>
      </template>
    </el-alert>
  </div>
</template>

<script>
export default {
  name: 'HealthAlerts',
  props: { alerts: { type: Array, required: true } },
  methods: {
    alertType(severity) {
      return severity === 'CRITICAL' ? 'error' : severity === 'WARNING' ? 'warning' : 'info'
    }
  }
}
</script>

<style scoped>
.health-alerts-panel {
  margin-top: 20px;
  padding: 20px;
  background: #fff8e6;
  border-left: 4px solid #E6A23C;
}

h3 {
  margin: 0 0 16px 0;
  color: #606266;
}
</style>
