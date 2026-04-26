<template>
  <div class="view">
    <Panel :title="title">
      <el-form :model="course" label-position="top">
        <el-row :gutter="20">
          <el-col :md="12" :sm="24">
            <el-form-item label="Title">
              <el-input v-model="course.title" placeholder="Course Title"></el-input>
            </el-form-item>
          </el-col>
          <el-col :md="12" :sm="24">
            <el-form-item label="Level">
              <el-select v-model="course.level" placeholder="Select Level">
                <el-option label="Beginner" value="Beginner"></el-option>
                <el-option label="Intermediate" value="Intermediate"></el-option>
                <el-option label="Advanced" value="Advanced"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :md="24" :sm="24">
            <el-form-item label="Subtitle">
              <el-input v-model="course.subtitle" placeholder="Course Subtitle"></el-input>
            </el-form-item>
          </el-col>
          <el-col :md="24" :sm="24">
            <el-form-item label="Description">
              <TiptapEditor v-model="course.description"></TiptapEditor>
            </el-form-item>
          </el-col>
          <el-col :md="8" :sm="24">
            <el-form-item label="Batch">
               <el-input v-model="course.batch"></el-input>
            </el-form-item>
          </el-col>
          <el-col :md="8" :sm="24">
            <el-form-item label="Price">
               <el-input-number v-model="course.price" :min="0"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :md="8" :sm="24">
            <el-form-item label="Status">
               <el-select v-model="course.status">
                <el-option label="Draft" value="draft"></el-option>
                <el-option label="Published" value="published"></el-option>
                <el-option label="Archived" value="archived"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item>
          <el-button type="primary" @click="saveCourse" :loading="loading">Save</el-button>
          <el-button @click="goList">Cancel</el-button>
          <el-button
            v-if="courseId && course.status === 'draft'"
            type="warning"
            @click="submitForApproval"
            style="margin-left:10px;"
          >Submit for Approval</el-button>
          <el-button
            v-if="courseId && course.status === 'pending_approval'"
            type="success"
            @click="approveCourse"
          >Approve</el-button>
          <el-button
            v-if="courseId && course.status === 'pending_approval'"
            type="danger"
            @click="rejectCourse"
          >Reject</el-button>
          <el-tag
            v-if="course.approval_status"
            :type="course.status === 'published' ? 'success' : course.status === 'pending_approval' ? 'warning' : 'info'"
            style="margin-left:12px;"
          >{{ course.approval_status }}</el-tag>
        </el-form-item>
      </el-form>
    </Panel>

    <Panel title="Class Sessions" v-if="courseId">
      <el-button type="primary" size="small" @click="openSessionDialog(null)" style="margin-bottom: 15px;">Add Session</el-button>
      <el-table :data="sessions" style="width: 100%">
        <el-table-column prop="order" label="Order" width="80"></el-table-column>
        <el-table-column label="Title">
          <template slot-scope="scope">
            <span>{{ scope.row.title }}</span>
            <span v-if="scope.row.recording" class="content-chip">📹</span>
            <span v-if="scope.row.note" class="content-chip">📝</span>
            <span v-if="scope.row.assignments && scope.row.assignments.length" class="content-chip">📌</span>
          </template>
        </el-table-column>
        <el-table-column prop="schedule_time" label="Schedule Time"></el-table-column>
        <el-table-column prop="status" label="Status"></el-table-column>
        <el-table-column label="Action" width="220">
          <template slot-scope="scope">
             <el-button v-if="scope.row.status !== 'Live'" size="mini" type="success" @click="toggleSessionStatus(scope.row, 'Live')">Go Live</el-button>
             <el-button v-if="scope.row.status === 'Live'" size="mini" type="danger" @click="toggleSessionStatus(scope.row, 'Closed')">End</el-button>
             <icon-btn name="Edit" icon="edit" @click.native="openSessionDialog(scope.row)"></icon-btn>
          </template>
        </el-table-column>
      </el-table>
    </Panel>

    <!-- Announcements Panel -->
    <Panel title="Announcements" v-if="courseId">
      <div style="display:flex;gap:10px;margin-bottom:15px;">
        <el-input v-model="newAnnTitle" placeholder="Announcement Title" style="width:260px;"></el-input>
        <el-input v-model="newAnnContent" type="textarea" :rows="2" placeholder="Content..." style="flex:1;"></el-input>
        <el-button type="primary" @click="postAnnouncement">Post</el-button>
      </div>
      <el-table :data="announcements" style="width:100%" empty-text="No announcements yet.">
        <el-table-column prop="title" label="Title" width="200"></el-table-column>
        <el-table-column prop="content" label="Content" show-overflow-tooltip></el-table-column>
        <el-table-column prop="author" label="Author" width="120"></el-table-column>
        <el-table-column prop="create_time" label="Posted" width="160"></el-table-column>
      </el-table>
    </Panel>

    <!-- Coupon Manager Panel -->
    <Panel title="Coupon Manager" v-if="courseId">
      <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:16px;">
        <el-form-item label="Code" style="margin:0;flex:0 0 130px;">
          <el-input v-model="newCoupon.code" placeholder="e.g. NEXUS50" style="text-transform:uppercase;"></el-input>
        </el-form-item>
        <el-form-item label="Discount" style="margin:0;flex:0 0 160px;">
          <el-input v-model="newCoupon.discount_text" placeholder="e.g. 50% off"></el-input>
        </el-form-item>
        <el-form-item label="Scope" style="margin:0;flex:0 0 160px;">
          <el-input v-model="newCoupon.scope" placeholder="e.g. All students"></el-input>
        </el-form-item>
        <el-form-item label="Usage Policy" style="margin:0;flex:0 0 160px;">
          <el-input v-model="newCoupon.usage_policy" placeholder="e.g. One-time use"></el-input>
        </el-form-item>
        <el-button type="primary" @click="createCoupon" style="height:36px;align-self:flex-end;">Create Coupon</el-button>
      </div>
      <el-table :data="coupons" style="width:100%" empty-text="No coupons yet.">
        <el-table-column prop="code" label="Code" width="140">
          <template slot-scope="scope">
            <code style="font-size:13px;font-weight:700;letter-spacing:0.05em;">{{ scope.row.code }}</code>
          </template>
        </el-table-column>
        <el-table-column prop="discount_text" label="Discount" width="140"></el-table-column>
        <el-table-column prop="scope" label="Scope"></el-table-column>
        <el-table-column prop="usage_policy" label="Usage Policy"></el-table-column>
        <el-table-column label="Status" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.is_active ? 'success' : 'info'" size="small">
              {{ scope.row.is_active ? 'Active' : 'Inactive' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="Created" width="150"></el-table-column>
        <el-table-column label="Action" width="150">
          <template slot-scope="scope">
            <el-button size="mini" @click="toggleCoupon(scope.row)">
              {{ scope.row.is_active ? 'Disable' : 'Enable' }}
            </el-button>
            <el-button size="mini" type="danger" @click="removeCoupon(scope.row.id)">Del</el-button>
          </template>
        </el-table-column>
      </el-table>
    </Panel>

    <!-- Session Dialog -->
    <el-dialog :title="sessionForm.id ? 'Edit Session' : 'Add Session'" :visible.sync="sessionDialogVisible" width="60%">
      <el-tabs v-model="sessionTab">
        <el-tab-pane label="Details" name="details">
          <el-form :model="sessionForm" label-position="top">
            <el-form-item label="Title">
               <el-input v-model="sessionForm.title"></el-input>
            </el-form-item>
            <el-form-item label="Schedule Time (e.g. Today, 7PM)">
               <el-input v-model="sessionForm.schedule_time"></el-input>
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="Scheduled Start">
                   <el-date-picker v-model="sessionForm.scheduled_start" type="datetime" placeholder="Start time"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="Scheduled End">
                   <el-date-picker v-model="sessionForm.scheduled_end" type="datetime" placeholder="End time"></el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="Order">
               <el-input-number v-model="sessionForm.order"></el-input-number>
            </el-form-item>
            <el-form-item label="Status">
               <el-select v-model="sessionForm.status" placeholder="Select Status">
                 <el-option label="Draft" value="Draft"></el-option>
                 <el-option label="Scheduled" value="Scheduled"></el-option>
                 <el-option label="Live" value="Live"></el-option>
                 <el-option label="Closed" value="Closed"></el-option>
               </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="Recording" name="recording" :disabled="!sessionForm.id">
          <el-form :model="sessionRecording" label-position="top">
            <el-form-item label="Video URL">
              <el-input v-model="sessionRecording.video_url"></el-input>
            </el-form-item>
            <el-form-item label="Duration">
              <el-input v-model="sessionRecording.duration" placeholder="e.g. 1h 30m"></el-input>
            </el-form-item>
            <el-button type="primary" @click="saveSessionRecording">Save Recording</el-button>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="Notes" name="notes" :disabled="!sessionForm.id">
          <el-form :model="sessionNote" label-position="top">
            <el-form-item label="Rich Content">
              <TiptapEditor v-model="sessionNote.content"></TiptapEditor>
            </el-form-item>
            <el-button type="primary" @click="saveSessionNote">Save Notes</el-button>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="Assignments" name="assignments" :disabled="!sessionForm.id">
          <div style="display: flex; gap: 10px; margin-bottom: 15px;">
            <el-input v-model="newAssignmentProblemId" placeholder="Problem ID (e.g. 1)" style="width: 200px;"></el-input>
            <el-input v-model="newAssignmentTitle" placeholder="Title" style="width: 200px;"></el-input>
            <el-button type="primary" @click="addAssignment">Bind Problem</el-button>
          </div>
          <el-table :data="sessionAssignments" style="width: 100%">
            <el-table-column prop="title" label="Title"></el-table-column>
            <el-table-column prop="problem" label="Problem ID"></el-table-column>
            <el-table-column label="Action">
              <template slot-scope="scope">
                 <icon-btn name="Delete" icon="trash" @click.native="removeAssignment(scope.row.id)"></icon-btn>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="Attendance" name="attendance" :disabled="!sessionForm.id">
          <div v-if="attendanceLoading" style="text-align:center;padding:20px;">Loading...</div>
          <div v-else>
            <p style="margin-bottom:12px;color:#aaa;">
              <strong>{{ sessionAttendance.count || 0 }}</strong> student(s) attended this session.
            </p>
            <el-table :data="sessionAttendance.records || []" style="width:100%" empty-text="No attendance records yet.">
              <el-table-column prop="username" label="Student"></el-table-column>
              <el-table-column prop="join_time" label="Joined At"></el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <div slot="footer" class="dialog-footer" v-if="sessionTab === 'details'">
        <el-button @click="sessionDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveSession" :loading="sessionLoading">Save</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../../api.js'
import TiptapEditor from '../../components/TiptapEditor.vue'

export default {
  name: 'CourseEditor',
  components: {
    TiptapEditor
  },
  data() {
    return {
      title: 'Create Course',
      loading: false,
      courseId: null,
      course: {
        title: '',
        subtitle: '',
        description: '',
        level: 'Beginner',
        batch: '',
        price: 0,
        status: 'draft',
      },
      sessions: [],
      sessionDialogVisible: false,
      sessionLoading: false,
      sessionTab: 'details',
      sessionRecording: { video_url: '', duration: '' },
      sessionNote: { content: '' },
      sessionAssignments: [],
      newAssignmentProblemId: '',
      newAssignmentTitle: '',
      sessionForm: {
        title: '',
        schedule_time: '',
        order: 0,
        status: 'Closed'
      },
      // Attendance
      sessionAttendance: { count: 0, records: [] },
      attendanceLoading: false,
      // Announcements
      announcements: [],
      newAnnTitle: '',
      newAnnContent: '',
      // Coupons
      coupons: [],
      newCoupon: { code: '', discount_text: '', scope: 'All students', usage_policy: 'One-time use' },
      couponLoading: false
    }
  },
  mounted() {
    this.courseId = this.$route.params.courseId
    if (this.courseId) {
      this.title = 'Edit Course'
      this.getCourse()
      this.getSessions()
      this.getAnnouncements()
      this.getCoupons()
    }
  },
  methods: {
    getCourse() {
      api.getCourse(this.courseId).then(res => {
        this.course = res.data.data
      })
    },
    getSessions() {
      api.getClassSessions(this.courseId).then(res => {
         this.sessions = res.data.data
      })
    },
    saveCourse() {
      this.loading = true
      let funcName = this.courseId ? 'editCourse' : 'createCourse'
      let data = Object.assign({}, this.course)
      if (this.courseId) data.id = this.courseId

      api[funcName](data).then(res => {
        this.loading = false
        this.$message.success('Saved successfully')
        if (!this.courseId) {
          this.$router.push({name: 'course-list'})
        }
      }, () => {
        this.loading = false
      })
    },
    goList() {
      this.$router.push({name: 'course-list'})
    },
    openSessionDialog(session) {
      if (session) {
        this.sessionForm = Object.assign({}, session)
        this.sessionRecording = { video_url: '', duration: '' }
        this.sessionNote = { content: '' }
        this.sessionAssignments = []
        this.sessionTab = 'details'
        this.sessionDialogVisible = true
        // Fetch fresh content from the API in parallel
        api.getSessionRecording(session.id).then(res => {
          const data = res.data.data
          if (data) this.sessionRecording = { video_url: data.video_url || '', duration: data.duration || '' }
        }).catch(() => {})
        api.getSessionNote(session.id).then(res => {
          const data = res.data.data
          if (data) this.sessionNote = { content: data.content || '' }
        }).catch(() => {})
        api.getSessionAssignments(session.id).then(res => {
          this.sessionAssignments = Array.isArray(res.data.data) ? res.data.data : []
        }).catch(() => {})
        this.loadSessionAttendance(session.id)
      } else {
        this.sessionForm = {
          course_id: this.courseId,
          title: '',
          schedule_time: '',
          order: 0,
          status: 'Closed'
        }
        this.sessionRecording = { video_url: '', duration: '' }
        this.sessionNote = { content: '' }
        this.sessionAssignments = []
        this.sessionTab = 'details'
        this.sessionDialogVisible = true
      }
    },
    saveSession() {
      this.sessionLoading = true
      let funcName = this.sessionForm.id ? 'editClassSession' : 'createClassSession'
      let data = Object.assign({}, this.sessionForm)
      if (!data.course_id) data.course_id = this.courseId
      
      api[funcName](data).then(res => {
        this.sessionLoading = false
        this.sessionDialogVisible = false
        this.getSessions()
        this.$message.success('Session saved')
      }, () => {
        this.sessionLoading = false
      })
    },
    toggleSessionStatus(session, newStatus) {
      let data = Object.assign({}, session)
      data.status = newStatus
      api.editClassSession(data).then(res => {
        this.$message.success(`Session status set to ${newStatus}`)
        this.getSessions()
      })
    },
    saveSessionRecording() {
      let data = Object.assign({}, this.sessionRecording)
      data.session_id = this.sessionForm.id
      api.createSessionRecording(data).then(res => {
        this.$message.success('Recording saved')
        this.getSessions()
      })
    },
    saveSessionNote() {
      let data = Object.assign({}, this.sessionNote)
      data.session_id = this.sessionForm.id
      api.createSessionNote(data).then(res => {
        this.$message.success('Notes saved')
        this.getSessions()
      })
    },
    addAssignment() {
      if (!this.newAssignmentProblemId) {
         this.$error("Problem ID is required")
         return
      }
      let data = {
         session_id: this.sessionForm.id,
         problem_id: this.newAssignmentProblemId,
         title: this.newAssignmentTitle || 'Assignment',
         weight: 1
      }
      api.createSessionAssignment(data).then(res => {
        this.$message.success('Assignment added')
        this.newAssignmentProblemId = ''
        this.newAssignmentTitle = ''
        this.getSessions()
        this.sessionAssignments.push(res.data.data)
      })
    },
    removeAssignment(id) {
       api.deleteSessionAssignment(id).then(res => {
         this.$message.success('Assignment removed')
         this.getSessions()
         this.sessionAssignments = this.sessionAssignments.filter(a => a.id !== id)
       })
    },
    // ── Attendance ──────────────────────────────────────────
    loadSessionAttendance(sessionId) {
      this.attendanceLoading = true
      this.sessionAttendance = { count: 0, records: [] }
      api.getSessionAttendance(sessionId).then(res => {
        this.sessionAttendance = res.data.data || { count: 0, records: [] }
        this.attendanceLoading = false
      }).catch(() => { this.attendanceLoading = false })
    },
    // ── Approval ─────────────────────────────────────────────
    submitForApproval() {
      api.submitCourseApproval({ course_id: this.courseId, action: 'submit' }).then(res => {
        this.course = res.data.data
        this.$message.success('Submitted for approval')
      })
    },
    approveCourse() {
      api.submitCourseApproval({ course_id: this.courseId, action: 'approve' }).then(res => {
        this.course = res.data.data
        this.$message.success('Course approved and published')
      })
    },
    rejectCourse() {
      this.$prompt('Enter rejection reason (optional)', 'Reject Course', {
        confirmButtonText: 'Reject',
        cancelButtonText: 'Cancel',
        inputPlaceholder: 'e.g. Incomplete content'
      }).then(({ value }) => {
        api.submitCourseApproval({ course_id: this.courseId, action: 'reject', reason: value || '' }).then(res => {
          this.course = res.data.data
          this.$message.warning('Course rejected')
        })
      }).catch(() => {})
    },
    // ── Announcements ────────────────────────────────────────
    getAnnouncements() {
      api.getCourseAnnouncements(this.courseId).then(res => {
        this.announcements = res.data.data || []
      }).catch(() => {})
    },
    postAnnouncement() {
      if (!this.newAnnTitle || !this.newAnnContent) {
        this.$error('Title and content are required')
        return
      }
      api.createCourseAnnouncement({
        course_id: this.courseId,
        title: this.newAnnTitle,
        content: this.newAnnContent
      }).then(res => {
        this.$message.success('Announcement posted')
        this.newAnnTitle = ''
        this.newAnnContent = ''
        this.getAnnouncements()
      })
    },
    // ── Coupons ───────────────────────────────────────────────
    getCoupons() {
      api.getCourseCoupons(this.courseId).then(res => {
        this.coupons = res.data.data || []
      }).catch(() => {})
    },
    createCoupon() {
      if (this.couponLoading) return
      const c = this.newCoupon
      if (!c.code || !c.discount_text) {
        this.$error('Code and Discount are required')
        return
      }
      this.couponLoading = true
      api.createCourseCoupon({ ...c, course_id: this.courseId, code: c.code.toUpperCase() }).then(res => {
        this.$message.success('Coupon created')
        this.newCoupon = { code: '', discount_text: '', scope: 'All students', usage_policy: 'One-time use' }
        this.getCoupons()
      }).finally(() => {
        this.couponLoading = false
      })
    },
    toggleCoupon(coupon) {
      api.toggleCourseCoupon(coupon.id).then(res => {
        coupon.is_active = res.data.data.is_active
        this.$message.success(`Coupon ${coupon.is_active ? 'enabled' : 'disabled'}`)
      })
    },
    removeCoupon(id) {
      this.$confirm('Delete this coupon?', 'Warning', { type: 'warning' }).then(() => {
        api.deleteCourseCoupon(id).then(() => {
          this.$message.success('Coupon deleted')
          this.getCoupons()
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.content-chip {
  display: inline-block;
  margin-left: 5px;
  font-size: 13px;
  vertical-align: middle;
  opacity: 0.85;
}
</style>
