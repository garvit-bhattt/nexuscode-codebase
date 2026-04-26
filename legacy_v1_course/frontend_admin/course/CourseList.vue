<template>
  <div class="view">
    <Panel title="Course List">
      <div slot="header">
        <el-input v-model="keyword" prefix-icon="el-icon-search" placeholder="Keywords">
        </el-input>
      </div>
      <el-button type="primary" size="small" @click="goCreate" style="margin-bottom: 15px;">Create Course</el-button>
      <el-table v-loading="loading" element-loading-text="loading" ref="table" :data="courseList" style="width: 100%">
        <el-table-column prop="id" width="80" label="ID">
        </el-table-column>
        <el-table-column prop="title" label="Title">
        </el-table-column>
        <el-table-column prop="level" label="Level" width="130">
        </el-table-column>
        <el-table-column label="Status" width="130">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'published' ? 'success' : 'primary'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column fixed="right" width="250" label="Operation">
          <div slot-scope="scope">
            <icon-btn name="Edit" icon="edit" @click.native="goEdit(scope.row.id)"></icon-btn>
          </div>
        </el-table-column>
      </el-table>
      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="currentChange" :page-size="pageSize"
          :total="total">
        </el-pagination>
      </div>
    </Panel>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'CourseList',
  data() {
    return {
      pageSize: 10,
      total: 0,
      courseList: [],
      keyword: '',
      loading: false,
      currentPage: 1
    }
  },
  mounted() {
    this.getCourseList(this.currentPage)
  },
  methods: {
    currentChange(page) {
      this.currentPage = page
      this.getCourseList(page)
    },
    getCourseList(page) {
      this.loading = true
      api.getCourseList((page - 1) * this.pageSize, this.pageSize, this.keyword).then(res => {
        this.loading = false
        this.total = res.data.data.total
        this.courseList = res.data.data.results
      }, res => {
        this.loading = false
      })
    },
    goEdit(courseId) {
      this.$router.push({ name: 'edit-course', params: { courseId } })
    },
    goCreate() {
      this.$router.push({ name: 'create-course' })
    }
  },
  watch: {
    'keyword'() {
      this.currentChange(1)
    }
  }
}
</script>
