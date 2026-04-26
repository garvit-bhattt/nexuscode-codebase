<template>
  <div class="discussion-container">
    <div class="page-content">
      <!-- Main Column: Discussion List -->
      <div class="main-column nexus-glass-card">
        <div class="glass-inner-padding">
          <!-- Header -->
          <div class="discussion-header">
            <h2 class="section-title">Discussions</h2>
            <div class="header-actions">
              <!-- Search Button -->
              <Poptip v-model="showSearchPopup" placement="bottom" width="300">
                <Button type="default" icon="ios-search" class="icon-btn" title="Search"></Button>
                <div slot="content">
                  <Input v-model="filters.search" @on-enter="doSearch" placeholder="Search discussions..." autofocus>
                  <Icon type="ios-search" slot="suffix" @click="doSearch" style="cursor: pointer" />
                  </Input>
                </div>
              </Poptip>

              <!-- Sort Dropdown -->
              <div class="sort-dropdown-wrapper">
                <Dropdown trigger="click" @on-click="handleSortChange">
                  <Button type="default" class="icon-btn" title="Sort">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="2"
                      stroke-linecap="round" stroke-linejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <polyline points="19 12 12 19 5 12"></polyline>
                    </svg>
                  </Button>
                  <DropdownMenu slot="list">
                    <DropdownItem name="newest" :selected="filters.sort === 'newest'">
                      <Icon type="md-time" /> Newest
                    </DropdownItem>
                    <DropdownItem name="popular" :selected="filters.sort === 'popular'">
                      <Icon type="md-trending-up" /> Most Popular
                    </DropdownItem>
                    <DropdownItem name="hot" :selected="filters.sort === 'hot'">
                      <Icon type="md-flame" /> Hot
                    </DropdownItem>
                    <DropdownItem name="trending" :selected="filters.sort === 'trending'">
                      <Icon type="md-pulse" /> Trending
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>

              <Button type="primary" icon="md-add" @click="showCreateModal = true" class="nexus-btn-primary">
                New Discussion
              </Button>
            </div>
          </div>

          <!-- Thread List -->
          <div v-if="loading" class="loading-container">
            <Spin size="large"></Spin>
          </div>

          <div v-else class="thread-list">
            <div v-for="thread in threads" :key="thread.id" class="thread-item" @click="goToThread(thread.id)">
              <div class="thread-header">
                <div class="thread-status">
                  <Icon v-if="thread.is_pinned" type="md-pin" class="pinned-icon" title="Pinned" />
                  <Icon v-if="thread.is_locked" type="md-lock" class="locked-icon" title="Locked" />
                  <Icon v-if="thread.accepted_reply_id" type="md-checkmark-circle" class="solved-icon" title="Solved" />
                </div>
                <div class="thread-main">
                  <h3 class="thread-title">{{ thread.title }}</h3>
                  <div class="thread-tags">
                    <span v-for="(tag, idx) in thread.tags" :key="tag.id" class="custom-tag"
                      :class="'tag-color-' + (idx % 5)">{{ tag.name }}</span>
                    <span class="custom-tag" :class="'type-' + thread.discussion_type">{{ thread.discussion_type
                      }}</span>
                  </div>
                  <div class="thread-meta">
                    <span class="author">
                      <Icon type="md-person" />
                      {{ thread.author_name }}
                    </span>
                    <span class="stats">
                      <Icon type="md-eye" />
                      {{ thread.view_count }} views
                    </span>
                    <span class="stats">
                      <Icon type="md-chatbubbles" />
                      {{ thread.reply_count }} replies
                    </span>
                    <span class="time">
                      <Icon type="md-time" />
                      {{ formatTime(thread.created_at) }}
                    </span>
                  </div>
                </div>
                <div class="thread-actions">
                  <!-- Vote display removed -->
                  <span v-if="isAdminRole" class="delete-icon-btn"
                    @click.stop="handleDeleteThread(thread.id)" title="Delete Discussion">
                    🗑️
                  </span>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div v-if="threads.length === 0 && !loading" class="empty-state">
              <Icon type="md-chatbubbles" size="64" color="#ccc" />
              <p>No discussions found</p>
              <Button type="primary" @click="showCreateModal = true">Start a Discussion</Button>
            </div>
          </div>

          <!-- Pagination -->
          <div class="pagination-wrapper" v-if="total > limit">
            <Button type="primary" @click="handleNextPage" :disabled="(page * limit) >= total" class="next-page-btn">
              Next Page <Icon type="md-arrow-round-forward"></Icon>
            </Button>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="sidebar-column">
        <!-- User Reputation Card -->
        <div class="nexus-glass-card" v-if="user">
          <div class="glass-inner-padding">
            <h3 class="sidebar-title">Your Stats</h3>
            <div class="reputation-stats">
              <div class="stat-item">
                <div class="stat-value">{{ reputation.total_points || 0 }}</div>
                <div class="stat-label">Reputation</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reputation.discussions_created || 0 }}</div>
                <div class="stat-label">Discussions</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reputation.replies_created || 0 }}</div>
                <div class="stat-label">Replies</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ reputation.helpful_answers || 0 }}</div>
                <div class="stat-label">Helpful</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Popular Tags -->
        <div class="nexus-glass-card">
          <div class="glass-inner-padding">
            <h3 class="sidebar-title">Popular Tags</h3>
            <div class="tag-cloud">
              <span v-for="(tag, index) in tags" :key="tag.id" @click="toggleTag(tag.name)" class="custom-tag clickable"
                :class="'tag-color-' + (index % 5)">
                {{ tag.name }}
              </span>
            </div>
          </div>
        </div>

        <!-- Quick Tips -->
        <div class="nexus-glass-card">
          <div class="glass-inner-padding">
            <h3 class="sidebar-title">Discussion Tips</h3>
            <ul class="tips-list">
              <li>Search before posting</li>
              <li>Use clear, descriptive titles</li>
              <li>Add relevant tags</li>
              <li>Include code examples</li>
              <li>Mark helpful answers</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Discussion Modal -->
    <Modal v-model="showCreateModal" title="Create New Discussion" width="700" :footer-hide="true">
      <Form ref="createForm" :model="createForm" :rules="createRules" label-position="top">
        <FormItem label="Title" prop="title">
          <Input v-model="createForm.title" placeholder="Enter a clear, descriptive title" :maxlength="256"
            show-word-limit />
        </FormItem>

        <FormItem label="Type" prop="discussion_type">
          <RadioGroup v-model="createForm.discussion_type">
            <Radio label="general">General</Radio>
            <Radio label="question">Question</Radio>
            <Radio label="bug">Bug Report</Radio>
            <Radio label="tutorial">Tutorial</Radio>
            <Radio label="announcement">Announcement</Radio>
          </RadioGroup>
        </FormItem>

        <FormItem label="Content" prop="content">
          <Input v-model="createForm.content" type="textarea" :rows="8"
            placeholder="Describe your discussion... (Markdown supported)" />
        </FormItem>

        <FormItem label="Tags">
          <Select v-model="createForm.tags" multiple placeholder="Select tags" style="width: 100%">
            <Option v-for="tag in tags" :key="tag.id" :value="tag.id">{{ tag.name }}</Option>
          </Select>
        </FormItem>

        <FormItem label="Related Problem (Optional)">
          <Input v-model="createForm.problem_id" placeholder="Enter problem ID" />
        </FormItem>

        <FormItem>
          <Button type="primary" @click="handleCreateThread" :loading="submitting" long>Create Discussion</Button>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script>
import api from '@oj/api'
import { mapGetters } from 'vuex'
import moment from 'moment'

export default {
  name: 'DiscussionThreadList',
  data() {
    return {
      loading: false,
      submitting: false,
      threads: [],
      tags: [],
      reputation: {},
      total: 0,
      page: 1,
      limit: 70,
      showSearchPopup: false,
      filters: {
        type: '',
        tag: '',
        sort: 'newest',
        search: ''
      },
      showCreateModal: false,
      createForm: {
        title: '',
        content: '',
        discussion_type: 'general',
        tags: [],
        problem_id: ''
      },
      createRules: {
        title: [
          { required: true, message: 'Title is required', trigger: 'blur' },
          { min: 5, message: 'Title must be at least 5 characters', trigger: 'blur' }
        ],
        content: [
          { required: true, message: 'Content is required', trigger: 'blur' },
          { min: 10, message: 'Content must be at least 10 characters', trigger: 'blur' }
        ],
        discussion_type: [
          { required: true, message: 'Type is required', trigger: 'change' }
        ]
      }
    }
  },
  computed: {
    ...mapGetters(['user', 'isAuthenticated', 'isAdminRole', 'isSuperAdmin'])
  },
  mounted() {
    this.fetchThreads()
    this.fetchTags()
    if (this.isAuthenticated && this.user) {
      this.fetchReputation()
    }
  },
  watch: {
    showCreateModal(val) {
      if (val) {
        document.body.classList.add('modal-open')
      } else {
        document.body.classList.remove('modal-open')
      }
    },
    isAuthenticated(val) {
      if (val && this.user) {
        this.fetchReputation()
      }
    },
    user(val) {
      if (val && this.isAuthenticated) {
        this.fetchReputation()
      }
    }
  },
  methods: {
    async fetchThreads() {
      this.loading = true
      try {
        const params = {
          limit: this.limit,
          offset: (this.page - 1) * this.limit,
          sort: this.filters.sort
        }

        if (this.filters.type) params.type = this.filters.type
        if (this.filters.tag) params.tag = this.filters.tag
        if (this.filters.search) params.search = this.filters.search
        if (this.$route.query.problem_id) params.problem_id = this.$route.query.problem_id

        const res = await api.getDiscussionThreads(params)
        this.threads = res.data.data.results
        this.total = res.data.data.total
      } catch (err) {
        this.$Message.error('Failed to load discussions')
      } finally {
        this.loading = false
      }
    },
    async fetchTags() {
      try {
        const res = await api.getDiscussionTags()
        this.tags = res.data.data
      } catch (err) {
        console.error('Failed to load tags:', err)
      }
    },
    async fetchReputation() {
      try {
        const res = await api.getUserReputation(this.user.id)
        this.reputation = res.data.data
      } catch (err) {
        console.error('Failed to load reputation:', err)
      }
    },
    async handleCreateThread() {
      this.$refs.createForm.validate(async (valid) => {
        if (!valid) return

        this.submitting = true
        try {
          const data = { ...this.createForm }
          if (data.problem_id) data.problem_id = parseInt(data.problem_id)

          await api.createDiscussionThread(data)
          this.$Message.success('Discussion created successfully!')
          this.showCreateModal = false
          this.$refs.createForm.resetFields()
          this.fetchThreads()
          this.fetchReputation()
        } catch (err) {
          this.$Message.error((err.data && err.data.error) || 'Failed to create discussion')
        } finally {
          this.submitting = false
        }
      })
    },
    filterByType(type) {
      this.filters.type = type
      this.page = 1
      this.fetchThreads()
    },
    toggleTag(tagName) {
      this.filters.tag = this.filters.tag === tagName ? '' : tagName
      this.page = 1
      this.fetchThreads()
    },
    handleSortChange(name) {
      this.filters.sort = name
      this.page = 1
      this.fetchThreads()
    },
    doSearch() {
      this.showSearchPopup = false
      this.page = 1
      this.fetchThreads()
    },
    clearSort() {
      this.filters.sort = 'newest'
      this.page = 1
      this.fetchThreads()
    },
    getSortIcon(sort) {
      var icons = {
        newest: 'md-time',
        popular: 'md-trending-up',
        hot: 'md-flame',
        trending: 'md-pulse'
      }
      return icons[sort] || 'md-funnel'
    },
    getSortLabel(sort) {
      var labels = {
        newest: 'Newest',
        popular: 'Most Popular',
        hot: 'Hot',
        trending: 'Trending'
      }
      return labels[sort] || sort
    },
    onPageChange(page) {
      this.page = page
      this.fetchThreads()
    },
    handleNextPage() {
      this.page++
      this.fetchThreads()
    },
    goToThread(id) {
      this.$router.push({ name: 'discussion-detail', params: { id } })
    },
    formatTime(time) {
      return moment(time).fromNow()
    },
    getTypeColor(type) {
      const colors = {
        general: 'default',
        question: 'blue',
        bug: 'red',
        tutorial: 'green',
        announcement: 'orange'
      }
      return colors[type] || 'default'
    },
    handleDeleteThread(id) {
      this.$Modal.confirm({
        title: 'Delete Discussion',
        content: '<p>Are you sure you want to delete this discussion completely?</p><p>This action <strong>cannot be undone</strong>.</p>',
        loading: true,
        onOk: async () => {
          try {
            await api.deleteDiscussionThread(id)
            this.$Modal.remove()
            this.$Message.success('Discussion deleted')
            this.fetchThreads()
          } catch (err) {
            this.$Modal.remove()
            this.$Message.error('Failed to delete discussion')
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="less">
@import '../../../../styles/theme.less';

@neon-blue: var(--nexus-primary);
@neon-green: var(--nexus-primary);
@neon-purple: rgba(255, 255, 255, 0.05);
@nexus-bg: transparent;
@nexus-card-bg: var(--pro-bg-card);
@nexus-border: var(--pro-border);
@nexus-text: var(--nexus-text-primary);
@nexus-text-muted: rgba(255, 255, 255, 0.6);
@nexus-accent: var(--nexus-primary);
@nexus-accent-hover: var(--nexus-primary);

.discussion-container {
  padding: 100px 20px 20px;
  min-height: 100vh;
  background: transparent;
}

.page-content {
  display: flex;
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.main-column {
  flex: 1;
  min-width: 0;
}

.sidebar-column {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 24px; // Increased gap for floating effect

  @media (max-width: 1024px) {
    display: none;
  }

  // "Crystal Glass" Design for Sidebar Cards
  .nexus-glass-card {
    border-radius: 20px;
    background: var(--nexus-surface) !important;
    backdrop-filter: blur(var(--nexus-blur)) !important;
    -webkit-backdrop-filter: blur(var(--nexus-blur)) !important;
    border: 1px solid var(--nexus-border) !important;
    box-shadow: var(--nexus-ring);
    transition: all 0.4s cubic-bezier(0.2, 0, 0.2, 1);

    &:hover {
      transform: translateY(-2px);
      background: var(--nexus-surface-hover) !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3), var(--nexus-ring-hover) !important;
      border-color: rgba(99, 102, 241, 0.3) !important;
    }
  }
}



.glass-inner-padding {
  padding: 24px;
}

.discussion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #e0e0e0;
  transition: all 0.2s;

  :deep(.ivu-icon) {
    color: #e0e0e0 !important;
    font-size: 18px !important;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.2);
    color: #4fc3f7;

    :deep(.ivu-icon) {
      color: #4fc3f7 !important;
    }
  }
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
  flex-wrap: wrap;
}

.left-filters,
.right-filters {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: rgba(79, 195, 247, 0.1);
  border: 1px solid rgba(79, 195, 247, 0.3);
  border-radius: 20px;
  color: #4fc3f7;
  font-size: 13px;
  margin-bottom: 16px;
  width: fit-content;

  .clear-sort {
    cursor: pointer;
    opacity: 0.7;
    transition: all 0.2s;

    &:hover {
      opacity: 1;
      color: #ff6b81;
    }
  }
}

.tags-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.tag-chip {
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
}

.thread-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.thread-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  background: var(--nexus-surface);
  backdrop-filter: blur(var(--nexus-blur));
  -webkit-backdrop-filter: blur(var(--nexus-blur));
  box-shadow: var(--nexus-ring);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0, 0.2, 1);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 0%;
    background: var(--nexus-accent);
    transition: height 0.3s ease;
  }

  &:hover {
    background: var(--nexus-surface-hover);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2), var(--nexus-ring-hover);
    transform: translateY(-2px) scale(1.005);
    border-color: rgba(99, 102, 241, 0.2);

    &::after {
      height: 40%;
    }
  }
}



.thread-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(100, 120, 150, 0.1);
  border: 1px solid rgba(100, 120, 150, 0.3);
  transition: all 0.2s;

  .rank-number {
    font-size: 14px;
    font-weight: 600;
    color: #b39ddb;
  }
}

// Top 3 special colors
.thread-item:nth-child(1) .thread-rank {
  background: rgba(255, 215, 0, 0.15);
  border-color: rgba(255, 215, 0, 0.5);

  .rank-number {
    color: #ffd700;
  }
}

.thread-item:nth-child(2) .thread-rank {
  background: rgba(192, 192, 192, 0.15);
  border-color: rgba(192, 192, 192, 0.5);

  .rank-number {
    color: #c0c0c0;
  }
}

.thread-item:nth-child(3) .thread-rank {
  background: rgba(205, 127, 50, 0.15);
  border-color: rgba(205, 127, 50, 0.5);

  .rank-number {
    color: #cd7f32;
  }
}

.thread-header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
}

.thread-status {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .pinned-icon {
    color: #ff9800;
  }

  .locked-icon {
    color: #f44336;
  }

  .solved-icon {
    color: #4caf50;
  }
}

.thread-main {
  flex: 1;
  min-width: 0;
}

.thread-title {
  font-size: 18px;
  font-weight: 500;
  margin: 0 0 8px 0;
  color: #4fc3f7;
  transition: color 0.2s;

  &:hover {
    color: #81d4fa;
  }
}

.thread-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

// Custom tag styles - guaranteed dark mode colors
.custom-tag {
  display: inline-block;
  padding: 2px 10px;
  font-size: 12px;
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.2s;

  &.clickable {
    cursor: pointer;

    &:hover {
      transform: translateY(-1px);
      filter: brightness(1.2);
    }
  }
}

// Tag color variations
.tag-color-0 {
  background: rgba(255, 107, 129, 0.2);
  border: 1px solid rgba(255, 107, 129, 0.5);
  color: #ff6b81;
}

.tag-color-1 {
  background: rgba(79, 195, 247, 0.2);
  border: 1px solid rgba(79, 195, 247, 0.5);
  color: #4fc3f7;
}

.tag-color-2 {
  background: rgba(105, 240, 174, 0.2);
  border: 1px solid rgba(105, 240, 174, 0.5);
  color: #69f0ae;
}

.tag-color-3 {
  background: rgba(255, 171, 64, 0.2);
  border: 1px solid rgba(255, 171, 64, 0.5);
  color: #ffab40;
}

.tag-color-4 {
  background: rgba(179, 157, 219, 0.2);
  border: 1px solid rgba(179, 157, 219, 0.5);
  color: #b39ddb;
}

// Discussion type colors
.type-general {
  background: rgba(79, 195, 247, 0.2);
  border: 1px solid rgba(79, 195, 247, 0.5);
  color: #4fc3f7;
}

.type-question {
  background: rgba(255, 171, 64, 0.2);
  border: 1px solid rgba(255, 171, 64, 0.5);
  color: #ffab40;
}

.type-bug {
  background: rgba(255, 82, 82, 0.2);
  border: 1px solid rgba(255, 82, 82, 0.5);
  color: #ff5252;
}

.type-tutorial {
  background: rgba(105, 240, 174, 0.2);
  border: 1px solid rgba(105, 240, 174, 0.5);
  color: #69f0ae;
}

.type-announcement {
  background: rgba(179, 157, 219, 0.2);
  border: 1px solid rgba(179, 157, 219, 0.5);
  color: #b39ddb;
}

.tag-small {
  font-size: 12px;
}

.thread-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: rgba(160, 170, 190, 0.8);
  flex-wrap: wrap;

  span {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .author {
    color: #b39ddb;
  }

  .stats {
    color: rgba(160, 170, 190, 0.7);
  }

  .time {
    color: rgba(140, 150, 170, 0.6);
  }
}

.thread-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 60px;
}

.delete-icon-btn {
  cursor: pointer;
  font-size: 24px !important;
  opacity: 0.6;
  transition: all 0.2s !important;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 50%;

  &:hover {
    opacity: 1;
    transform: scale(1.2);
  }
}

.vote-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  .vote-count {
    font-size: 16px;
    font-weight: 600;
  }
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.4);

  p {
    margin: 16px 0 24px;
    font-size: 16px;
  }
}

.pagination-container {
  margin-top: 24px;
  text-align: center;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.reputation-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 6px;

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    color: #4fc3f7;
  }

  .stat-label {
    font-size: 12px;
    color: rgba(160, 170, 190, 0.7);
    margin-top: 4px;
  }

  &:nth-child(1) .stat-value {
    color: #4fc3f7;
  }

  &:nth-child(2) .stat-value {
    color: #69f0ae;
  }

  &:nth-child(3) .stat-value {
    color: #ffab40;
  }

  &:nth-child(4) .stat-value {
    color: #ff6b81;
  }
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  .tag-cloud-item {
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      transform: scale(1.05);
    }
  }
}

.tips-list {
  padding-left: 20px;
  margin: 0;
  font-size: 14px;
  color: @nexus-text-muted;

  li {
    margin-bottom: 8px;
  }
}

.loading-container {
  text-align: center;
  padding: 60px 20px;
}

// Dark mode tag overrides - Colorful tags
:deep(.ivu-tag) {
  background: rgba(79, 195, 247, 0.15) !important;
  border: 1px solid rgba(79, 195, 247, 0.4) !important;
  color: #4fc3f7 !important;

  &:hover {
    background: rgba(79, 195, 247, 0.25) !important;
  }
}

:deep(.ivu-tag-default) {
  background: rgba(156, 136, 255, 0.15) !important;
  border: 1px solid rgba(156, 136, 255, 0.4) !important;
  color: #9c88ff !important;
}

:deep(.ivu-tag-blue) {
  background: rgba(0, 188, 212, 0.2) !important;
  border: 1px solid rgba(0, 188, 212, 0.5) !important;
  color: #00e5ff !important;
}

:deep(.ivu-tag-red) {
  background: rgba(255, 82, 82, 0.2) !important;
  border: 1px solid rgba(255, 82, 82, 0.5) !important;
  color: #ff5252 !important;
}

:deep(.ivu-tag-green) {
  background: rgba(105, 240, 174, 0.2) !important;
  border: 1px solid rgba(105, 240, 174, 0.5) !important;
  color: #69f0ae !important;
}

:deep(.ivu-tag-orange) {
  background: rgba(255, 171, 64, 0.2) !important;
  border: 1px solid rgba(255, 171, 64, 0.5) !important;
  color: #ffab40 !important;
}

:deep(.ivu-tag-primary) {
  background: rgba(79, 195, 247, 0.25) !important;
  border: 1px solid rgba(79, 195, 247, 0.6) !important;
  color: #4fc3f7 !important;
}

// Colorful tag variations for variety
.thread-tags :deep(.ivu-tag:nth-child(1)) {
  background: rgba(255, 107, 129, 0.15) !important;
  border-color: rgba(255, 107, 129, 0.4) !important;
  color: #ff6b81 !important;
}

.thread-tags :deep(.ivu-tag:nth-child(2)) {
  background: rgba(126, 87, 194, 0.15) !important;
  border-color: rgba(126, 87, 194, 0.4) !important;
  color: #b39ddb !important;
}

.tag-cloud :deep(.ivu-tag:nth-child(3n+1)) {
  background: rgba(255, 107, 129, 0.15) !important;
  border-color: rgba(255, 107, 129, 0.4) !important;
  color: #ff6b81 !important;
}

.tag-cloud :deep(.ivu-tag:nth-child(3n+2)) {
  background: rgba(79, 195, 247, 0.15) !important;
  border-color: rgba(79, 195, 247, 0.4) !important;
  color: #4fc3f7 !important;
}

.tag-cloud :deep(.ivu-tag:nth-child(3n)) {
  background: rgba(105, 240, 174, 0.15) !important;
  border-color: rgba(105, 240, 174, 0.4) !important;
  color: #69f0ae !important;
}

// Input and select dark mode
:deep(.ivu-input) {
  background: rgba(20, 30, 50, 0.6) !important;
  border-color: @nexus-border !important;
  color: @nexus-text !important;

  &::placeholder {
    color: @nexus-text-muted !important;
  }
}

:deep(.ivu-select-selection) {
  background: rgba(20, 30, 50, 0.6) !important;
  border-color: @nexus-border !important;
  color: @nexus-text !important;
}

:deep(.ivu-select-placeholder) {
  color: @nexus-text-muted !important;
}

:deep(.ivu-btn-default) {
  background: rgba(40, 50, 70, 0.8) !important;
  border-color: @nexus-border !important;
  color: @nexus-text !important;

  &:hover {
    border-color: @nexus-accent !important;
    color: @nexus-accent !important;
  }
}

/* Dropdown styles moved to global section below */
</style>

<style lang="less">
/* Global Dropdown styles - Single source of truth */
.ivu-dropdown-menu {
  background: #0D1117 !important;
  border: 1px solid #1F2937 !important;
  border-radius: 8px !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5) !important;
  padding: 8px 0 !important;
}

.ivu-dropdown-item {
  color: #e0e0e0 !important;
  padding: 12px 16px !important;
  transition: all 0.2s !important;
  background: transparent !important;
  border: none !important;
}

.ivu-dropdown-item:hover {
  background: rgba(74, 222, 128, 0.12) !important;
  color: #4ADE80 !important;
}

.ivu-dropdown-item-selected {
  background: rgba(74, 222, 128, 0.2) !important;
  color: #4ADE80 !important;
  font-weight: 500 !important;
}

/* Create Discussion Modal - Nexus Theme */
.ivu-modal {
  background: rgba(13, 17, 23, 0.95) !important;
  border: 1px solid #1F2937 !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8) !important;
  border-radius: 16px !important;
}

/* Modal Backdrop Blur */
.ivu-modal-mask {
  background: rgba(0, 0, 0, 0.5) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
}

/* Blur navbar and header when modal is open */
body.modal-open>nav,
body.modal-open>header,
body.modal-open .navbar,
body.modal-open .nav-bar {
  filter: blur(4px) !important;
  transition: filter 0.3s ease !important;
}

/* Make sure modal stays clear */
body.modal-open .ivu-modal,
body.modal-open .ivu-modal-mask {
  filter: none !important;
}

/* Only blur the discussion container background, not modal */
body.modal-open .discussion-container {
  filter: blur(4px) !important;
  transition: filter 0.3s ease !important;
}

.ivu-modal-header {
  background: rgba(13, 17, 23, 0.8) !important;
  border-bottom: 1px solid #1F2937 !important;
  padding: 20px 24px !important;
  border-radius: 16px 16px 0 0 !important;
}

.ivu-modal-header-inner {
  color: #ffffff !important;
  font-weight: 600 !important;
  font-size: 18px !important;
}

.ivu-modal-content {
  background: rgba(13, 17, 23, 0.9) !important;
  padding: 24px !important;
  border-radius: 0 0 16px 16px !important;
}

/* Form Elements */
.ivu-form-item-label {
  color: #e0e0e0 !important;
  font-weight: 500 !important;
}

.ivu-form-item-label label {
  color: #ffffff !important;
}

.ivu-form-item-label .ivu-form-item-required-mark {
  color: #F87171 !important;
}

.ivu-input {
  background: rgba(20, 30, 50, 0.8) !important;
  border: 1px solid #1F2937 !important;
  color: #ffffff !important;
  transition: all 0.2s !important;
}

.ivu-input::placeholder {
  color: #6B7280 !important;
}

.ivu-input:focus {
  border-color: #4ADE80 !important;
  box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.1) !important;
}

.ivu-input-textarea textarea {
  background: rgba(20, 30, 50, 0.8) !important;
  color: #ffffff !important;
  border: 1px solid #1F2937 !important;
}

.ivu-input-textarea textarea:focus {
  border-color: #4ADE80 !important;
  box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.1) !important;
}

/* Radio Buttons */
.ivu-radio-wrapper {
  color: #e0e0e0 !important;
}

.ivu-radio-input:checked+.ivu-radio-inner {
  border-color: #4ADE80 !important;
  background: #4ADE80 !important;
}

.ivu-radio-inner {
  border: 2px solid #1F2937 !important;
  background: rgba(20, 30, 50, 0.6) !important;
}

/* Select Dropdown */
.ivu-select-selection {
  background: rgba(20, 30, 50, 0.8) !important;
  border: 1px solid #1F2937 !important;
  color: #ffffff !important;
}

.ivu-select-placeholder {
  color: #6B7280 !important;
}

.ivu-select-selection:focus {
  border-color: #4ADE80 !important;
  box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.1) !important;
}

.ivu-select-dropdown {
  background: linear-gradient(135deg, #030712 0%, #0D1117 100%) !important;
  border: 1px solid #1F2937 !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5) !important;
}

.ivu-select-item {
  color: #e0e0e0 !important;
}

.ivu-select-item:hover {
  background: rgba(74, 222, 128, 0.12) !important;
  color: #4ADE80 !important;
}

.ivu-select-item-selected {
  background: rgba(74, 222, 128, 0.2) !important;
  color: #4ADE80 !important;
  font-weight: 500 !important;
}

/* Word Count in Input */
.ivu-input-word-count {
  color: #6B7280 !important;
}

/* Form Error Messages */
.ivu-form-item-error-tip {
  color: #F87171 !important;
  font-size: 13px !important;
}

/* Close Button */
.ivu-modal-close {
  color: #e0e0e0 !important;
  transition: all 0.2s !important;
}

.ivu-modal-close:hover {
  color: #4ADE80 !important;
  transform: rotate(90deg) !important;
}
</style>
