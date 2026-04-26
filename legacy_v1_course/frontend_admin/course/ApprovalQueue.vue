<template>
  <div class="view">
    <Panel title="Course Approval Queue">
      <div class="queue-head">
        <p class="queue-subtitle">Review and approve courses submitted by mentors before they go live.</p>
        <el-button size="small" icon="el-icon-refresh" @click="loadQueue" :loading="loading">Refresh</el-button>
      </div>

      <div v-if="!loading && queue.length === 0" class="empty-queue">
        <i class="el-icon-check" style="font-size:48px;color:#4ade80;display:block;margin-bottom:12px;"></i>
        <p>No courses pending approval. All clear! ✅</p>
      </div>

      <el-table v-else :data="queue" style="width:100%" v-loading="loading">
        <el-table-column label="Course" min-width="200">
          <template slot-scope="scope">
            <strong>{{ scope.row.title }}</strong>
            <div style="font-size:12px;color:#aaa;margin-top:2px;">{{ scope.row.level }} · ₹{{ scope.row.price }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="mentor" label="Mentor" width="130"></el-table-column>
        <el-table-column prop="created_by" label="Created By" width="130"></el-table-column>
        <el-table-column prop="submitted_at" label="Submitted" width="160"></el-table-column>
        <el-table-column prop="approval_status" label="Status" width="150">
          <template slot-scope="scope">
            <el-tag type="warning" size="small">{{ scope.row.approval_status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="240">
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="success"
              :loading="scope.row._approving"
              @click="approve(scope.row)"
            >✓ Approve</el-button>
            <el-button
              size="mini"
              type="danger"
              :loading="scope.row._rejecting"
              @click="reject(scope.row)"
            >✗ Reject</el-button>
            <el-button
              size="mini"
              @click="preview(scope.row)"
            >Preview</el-button>
          </template>
        </el-table-column>
      </el-table>
    </Panel>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'CourseApprovalQueue',
  data() {
    return {
      queue: [],
      loading: false
    }
  },
  mounted() {
    this.loadQueue()
  },
  methods: {
    loadQueue() {
      this.loading = true
      api.getApprovalQueue().then(res => {
        this.queue = (res.data.data || []).map(c => ({ ...c, _approving: false, _rejecting: false }))
        this.loading = false
      }).catch(() => {
        this.loading = false
        this.$error('Failed to load approval queue. Make sure you are a superadmin.')
      })
    },
    approve(course) {
      course._approving = true
      api.submitCourseApproval({ course_id: course.id, action: 'approve' }).then(() => {
        this.$message.success(`"${course.title}" approved and published!`)
        this.queue = this.queue.filter(c => c.id !== course.id)
      }).catch(() => {
        course._approving = false
      })
    },
    reject(course) {
      this.$prompt('Enter rejection reason (optional)', `Reject "${course.title}"`, {
        confirmButtonText: 'Reject',
        cancelButtonText: 'Cancel',
        inputPlaceholder: 'e.g. Incomplete content, missing recordings'
      }).then(({ value }) => {
        course._rejecting = true
        api.submitCourseApproval({
          course_id: course.id,
          action: 'reject',
          reason: value || ''
        }).then(() => {
          this.$message.warning(`"${course.title}" rejected and moved back to draft.`)
          this.queue = this.queue.filter(c => c.id !== course.id)
        }).catch(() => {
          course._rejecting = false
        })
      }).catch(() => {})
    },
    preview(course) {
      this.$router.push({ name: 'edit-course', params: { courseId: course.id } })
    }
  }
}
</script>

<style scoped>
.queue-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.queue-subtitle {
  color: #aaa;
  font-size: 14px;
  margin: 0;
}
.empty-queue {
  text-align: center;
  padding: 60px 20px;
  color: #aaa;
  font-size: 15px;
}
</style>
