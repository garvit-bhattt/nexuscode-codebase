<template>
  <div id="app">
    <router-view></router-view>
  </div>
</template>

<script>
export default {
  name: 'app',
  components: {}
}
</script>

<style lang="less">
body {
  margin: 0;
  padding: 0;
  font-family: "Outfit", "Inter", sans-serif;
  font-size: 14px;
  -webkit-font-smoothing: antialiased;
  background-color: #050508 !important;
  color: #ffffff;
}

#app {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 100%;
}

/* Global iView/ElementUI Overrides for Premium Admin */
.el-card, .panel {
  background: rgba(255, 255, 255, 0.03) !important;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 12px !important;
  color: #fff !important;
}

.el-table {
  background: transparent !important;
  color: #fff !important;
  th {
    background: rgba(255, 255, 255, 0.05) !important;
    color: #94a3b8 !important;
  }
  td {
    background: transparent !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
  }
  tr:hover td {
    background: rgba(255, 255, 255, 0.02) !important;
  }
}
</style>
