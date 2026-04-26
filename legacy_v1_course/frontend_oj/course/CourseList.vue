<template>
  <div class="course-list-page">
    <div class="header-section">
      <h1>Courses Hub</h1>
      <p>Discover courses, join cohorts, and accelerate your learning.</p>
    </div>

    <div class="filter-section panel-surface">
      <div class="search-wrap">
        <input v-model="filters.keyword" type="text" placeholder="Search courses by name or desc..." @keyup.enter="fetchCourses(1)" />
      </div>
      <div class="level-wrap">
        <select v-model="filters.level" @change="fetchCourses(1)">
          <option value="">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Expert">Expert</option>
        </select>
      </div>
      <button class="action action-primary" @click="fetchCourses(1)">Search</button>
    </div>

    <div class="courses-grid" v-if="!loading && courses.length">
      <article v-for="course in courses" :key="course.id" class="course-card panel-surface" @click="goToCourse(course.id)">
        <div class="course-thumbnail" :style="course.thumbnail ? `background-image: url(${course.thumbnail})` : ''">
          <span class="level-badge">{{ course.level || 'All Levels' }}</span>
        </div>
        <div class="course-info">
          <h2>{{ course.title }}</h2>
          <p class="short-desc">{{ course.short_description || 'A comprehensive course to elevate your skills.' }}</p>
          <div class="meta-row">
            <div>
              <span>Sessions</span>
              <strong>{{ course.session_count || 0 }}</strong>
            </div>
            <div>
              <span>Students</span>
              <strong>{{ course.enrolled_count || 0 }}</strong>
            </div>
            <div v-if="course.is_enrolled" class="enroll-badge-wrapper">
              <span class="enrolled-indicator">Enrolled</span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div v-else-if="!loading && !courses.length" class="empty-state panel-surface">
      <p>No courses found matching your criteria.</p>
      <button class="action" @click="clearFilters">Clear Filters</button>
    </div>

    <div v-else class="loading-state panel-surface">
      <p>Loading courses...</p>
    </div>

    <Pagination
      v-if="total > limit"
      :total="total"
      :page-size="limit"
      @on-change="changePage"
      :current.sync="page">
    </Pagination>
  </div>
</template>

<script>
import api from '../../api.js'
import Pagination from '@oj/components/Pagination'

export default {
  name: 'CourseList',
  components: {
    Pagination
  },
  data() {
    return {
      courses: [],
      total: 0,
      limit: 12,
      page: 1,
      loading: true,
      filters: {
        keyword: '',
        level: ''
      }
    }
  },
  mounted() {
    this.fetchCourses(1)
  },
  methods: {
    fetchCourses(pageIndex) {
      if (pageIndex) this.page = pageIndex
      this.loading = true
      let offset = (this.page - 1) * this.limit
      api.getCourseList(offset, this.limit, this.filters.keyword, this.filters.level).then(res => {
        this.courses = res.data.data.results || []
        this.total = res.data.data.total || 0
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    changePage(page) {
      this.fetchCourses(page)
    },
    clearFilters() {
      this.filters.keyword = ''
      this.filters.level = ''
      this.fetchCourses(1)
    },
    goToCourse(courseId) {
      this.$router.push({ name: 'course-details', params: { courseId: courseId } })
    }
  }
}
</script>

<style scoped>
.course-list-page {
  padding: 100px 20px 40px;
  max-width: 1280px;
  margin: 0 auto;
  min-height: 100vh;
}

.header-section {
  text-align: center;
  margin-bottom: 40px;
  color: var(--nexus-text-primary);
}

.header-section h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  margin-bottom: 10px;
  letter-spacing: -0.04em;
}

.header-section p {
  color: var(--nexus-text-secondary);
  font-size: 1.1rem;
}

.filter-section {
  display: flex;
  gap: 16px;
  padding: 20px;
  margin-bottom: 40px;
  align-items: center;
  flex-wrap: wrap;
}

.panel-surface {
  background: var(--nexus-surface);
  border: 1px solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  transition: var(--nexus-transition);
}

.search-wrap {
  flex: 1;
  min-width: 250px;
}

.search-wrap input,
.level-wrap select {
  width: 100%;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  color: var(--nexus-text-primary);
  font-size: 1rem;
  outline: none;
}

.search-wrap input:focus,
.level-wrap select:focus {
  border-color: var(--nexus-primary);
}

.action {
  cursor: pointer;
  padding: 12px 24px;
  border-radius: 999px;
  font-weight: 700;
  transition: all 0.2s;
  border: 1px solid var(--nexus-border);
  background: transparent;
  color: var(--nexus-text-primary);
}

.action:hover {
  background: rgba(255,255,255,0.05);
}

.action-primary {
  background: var(--nexus-primary);
  color: #000;
  border-color: var(--nexus-primary);
}

.action-primary:hover {
  background: var(--nexus-primary);
  opacity: 0.9;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.course-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: pointer;
}

.course-card:hover {
  transform: translateY(-4px);
  border-color: var(--nexus-border-hover);
  background: var(--nexus-surface-hover);
}

.course-thumbnail {
  height: 180px;
  background-color: rgba(255, 255, 255, 0.02);
  background-size: cover;
  background-position: center;
  position: relative;
  border-bottom: 1px solid var(--nexus-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-thumbnail::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.2) 0%, transparent 100%);
}

.level-badge {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border: 1px solid rgba(255,255,255,0.1);
  z-index: 1;
}

.course-info {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.course-info h2 {
  font-size: 1.25rem;
  margin-bottom: 8px;
  color: var(--nexus-text-primary);
  line-height: 1.3;
}

.short-desc {
  flex: 1;
  color: var(--nexus-text-secondary);
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 24px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.meta-row {
  display: flex;
  justify-content: flex-start;
  gap: 32px;
  align-items: center;
  border-top: 1px solid var(--nexus-border);
  padding-top: 20px;
}

.meta-row div span {
  display: block;
  font-size: 0.7rem;
  color: var(--nexus-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 700;
  margin-bottom: 4px;
}

.meta-row div strong {
  display: block;
  color: var(--nexus-text-primary);
  font-size: 1.1rem;
}

.enroll-badge-wrapper {
  margin-left: auto;
}

.enrolled-indicator {
  color: var(--nexus-primary);
  font-weight: 700;
  font-size: 0.85rem;
  background: rgba(var(--nexus-primary-rgb, 144, 202, 249), 0.1);
  padding: 4px 8px;
  border-radius: 4px;
}

.empty-state, .loading-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--nexus-text-secondary);
}

.empty-state p {
  margin-bottom: 20px;
  font-size: 1.1rem;
}
</style>
