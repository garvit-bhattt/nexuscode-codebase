<template>
  <div class="view">
    <Panel title="Integrity Center">
      <div v-loading="loading">
        <el-alert
          title="Phase 3 Feature"
          type="info"
          description="Plagiarism detection and behavior analysis tools are currently under development."
          show-icon>
        </el-alert>
        <div style="margin-top: 20px; text-align: center;">
          <i class="el-icon-fa-shield" style="font-size: 100px; color: #f2f2f2;"></i>
        </div>
      </div>
    </Panel>
  </div>
</template>

<script>
  export default {
    name: 'Integrity',
    data () {
      return {
        loading: false
      }
    }
  }
</script>
