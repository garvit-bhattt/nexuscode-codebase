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

          <div v-else class="thread-feed">
            <div v-for="thread in threads" :key="thread.id" class="thread-feed-item" @click="goToThread(thread.id)">
              <div class="feed-item-content">
                <div class="feed-main">
                  <div class="feed-title-row">
                    <div class="thread-status-icons">
                      <Icon v-if="thread.is_pinned" type="md-pin" class="pinned-icon" />
                      <Icon v-if="thread.is_locked" type="md-lock" class="locked-icon" />
                    </div>
                    <h3 class="feed-thread-title">{{ thread.title }}</h3>
                  </div>
                  
                  <div class="feed-meta-row">
                    <span class="feed-author">
                      {{ thread.author_name }}
                    </span>
                    <span class="feed-dot"></span>
                    <span class="feed-stat">
                      {{ thread.view_count }} views
                    </span>
                    <span class="feed-dot"></span>
                    <span class="feed-stat">
                      {{ thread.reply_count }} replies
                    </span>
                    <span class="feed-dot"></span>
                    <span class="feed-time">
                      {{ formatTime(thread.created_at) }}
                    </span>
                  </div>
                </div>
                
                <div class="feed-actions">
                  <span v-if="isAdminRole" class="feed-delete-btn" @click.stop="handleDeleteThread(thread.id)">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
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

/* DISCUSSION THREAD LIST — TERRACOTTA FORGE */

.discussion-container {
  padding: 100px 20px 40px;
  min-height: 100vh;
  background: transparent;
}

.page-content {
  display: flex;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.main-column {
  flex: 1;
  min-width: 0;
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 24px;
}

.sidebar-column {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 1024px) { display: none; }
}

.glass-inner-padding { padding: 0; }

/* Sidebar cards */
.sidebar-widget {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 20px;
  transition: var(--nexus-transition);

  &:hover {
    transform: translate(-2px, -2px);
    box-shadow: var(--nexus-shadow-brutal-hover);
    border-color: var(--nexus-primary);
  }
}

/* Discussion Header */
.discussion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);
}

.section-title {
  font-family: var(--font-heading, 'Space Grotesk', sans-serif);
  font-size: 22px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--nexus-text-primary);
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Icon Buttons */
.icon-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-border) !important;
  border-radius: 0 !important;
  color: var(--nexus-text-secondary);
  transition: var(--nexus-transition);

  :deep(.ivu-icon) {
    color: var(--nexus-text-secondary) !important;
    font-size: 16px !important;
  }

  &:hover {
    border-color: var(--nexus-primary) !important;
    color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08) !important;

    :deep(.ivu-icon) { color: var(--nexus-primary) !important; }
  }
}

/* Primary Button */
.nexus-btn-primary {
  font-family: var(--font-subheading, 'Inter', sans-serif) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  border-radius: 0 !important;
}

/* Thread List */
.thread-feed {
  display: flex;
  flex-direction: column;
}

.thread-feed-item {
  padding: 24px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.02);
    padding-left: 12px;
    padding-right: 12px;
    border-radius: 8px;
    border-bottom-color: transparent;

    .feed-thread-title {
      color: var(--nexus-primary);
    }
  }
}

.feed-item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.feed-main {
  flex: 1;
  min-width: 0;

  .feed-title-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;

    .thread-status-icons {
      display: flex;
      gap: 6px;
      flex-shrink: 0;

      .pinned-icon { color: var(--nexus-warning); font-size: 16px; }
      .locked-icon { color: var(--nexus-danger); font-size: 16px; }
    }

    .feed-thread-title {
      font-size: 18px;
      font-weight: 600;
      color: #fff;
      line-height: 1.4;
      margin: 0;
      transition: color 0.2s;
    }
  }

  .feed-meta-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.4);

    .feed-author {
      color: var(--nexus-primary);
      font-weight: 500;
    }

    .feed-dot {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
    }

    .feed-stat, .feed-time {
      white-space: nowrap;
    }
  }
}

.feed-actions {
  flex-shrink: 0;

  .feed-delete-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: rgba(255, 255, 255, 0.3);
    transition: all 0.2s;

    &:hover {
      background: rgba(239, 68, 68, 0.1);
      color: var(--nexus-danger);
      transform: scale(1.1);
    }
  }
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--nexus-text-secondary);

  p {
    margin: 16px 0 24px;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
}

/* Loading */
.loading-container { text-align: center; padding: 60px 20px; }

/* Pagination */
.pagination-wrapper { margin-top: 24px; display: flex; justify-content: center; }
.next-page-btn {
  font-family: var(--font-subheading, 'Inter', sans-serif) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  border-radius: 0 !important;
}

/* Sort indicator */
.sort-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border: var(--nexus-border-width) solid var(--nexus-primary);
  color: var(--nexus-primary);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  margin-bottom: 14px;
  width: fit-content;

  .clear-sort {
    cursor: pointer;
    opacity: 0.6;
    &:hover { opacity: 1; color: var(--nexus-danger); }
  }
}

/* Sidebar Widgets */
.sidebar-title {
  font-family: var(--font-heading, 'Space Grotesk', sans-serif);
  font-size: 13px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--nexus-primary);
  margin: 0 0 14px 0;
}

.reputation-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(var(--nexus-primary-rgb), 0.04);

  .stat-value {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 22px;
    font-weight: 900;
    color: var(--nexus-primary);
  }

  .stat-label {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    color: var(--nexus-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-top: 4px;
  }

  &:nth-child(2) .stat-value { color: var(--nexus-success); }
  &:nth-child(3) .stat-value { color: var(--nexus-warning); }
  &:nth-child(4) .stat-value { color: var(--nexus-danger); }
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tips-list {
  padding-left: 18px;
  margin: 0;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 12px;
  color: var(--nexus-text-secondary);

  li { margin-bottom: 6px; }
}

/* iView Component overrides */
:deep(.ivu-input) {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  color: var(--nexus-text-primary) !important;

  &::placeholder { color: var(--nexus-text-muted) !important; }
}

:deep(.ivu-select-selection) {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  color: var(--nexus-text-primary) !important;
}

:deep(.ivu-btn-default) {
  background: transparent !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  color: var(--nexus-text-secondary) !important;

  &:hover {
    border-color: var(--nexus-primary) !important;
    color: var(--nexus-primary) !important;
    background: rgba(var(--nexus-primary-rgb), 0.08) !important;
  }
}

:deep(.ivu-tag) {
  background: rgba(var(--nexus-primary-rgb), 0.1) !important;
  border: var(--nexus-border-width) solid var(--nexus-primary) !important;
  border-radius: 0 !important;
  color: var(--nexus-primary) !important;
  font-family: var(--font-body, 'JetBrains Mono', monospace) !important;
  font-size: 11px !important;
  text-transform: uppercase !important;
}
</style>

<style lang="less">
/* Global modal & dropdown overrides — Terracotta Forge */
.ivu-dropdown-menu {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  box-shadow: 5px 5px 0px rgba(0, 0, 0, 0.5) !important;
  padding: 6px 0 !important;
}

.ivu-dropdown-item {
  color: var(--nexus-text-secondary) !important;
  font-family: var(--font-body, 'JetBrains Mono', monospace) !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.04em !important;
  padding: 10px 16px !important;
  border-radius: 0 !important;
  background: transparent !important;
  border: none !important;
  transition: all 0.15s !important;
}

.ivu-dropdown-item:hover {
  background: rgba(var(--nexus-primary-rgb), 0.12) !important;
  color: var(--nexus-primary) !important;
}

.ivu-dropdown-item-selected {
  background: rgba(var(--nexus-primary-rgb), 0.2) !important;
  color: var(--nexus-primary) !important;
  font-weight: 700 !important;
}

.ivu-modal {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  box-shadow: 8px 8px 0px rgba(0, 0, 0, 0.6) !important;
}

.ivu-modal-mask {
  background: rgba(0, 0, 0, 0.7) !important;
}

.ivu-modal-header {
  background: var(--nexus-bg) !important;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  padding: 16px 20px !important;
  border-radius: 0 !important;
}

.ivu-modal-header-inner {
  color: var(--nexus-text-primary) !important;
  font-family: var(--font-heading, 'Space Grotesk', sans-serif) !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  font-size: 16px !important;
}

.ivu-modal-content {
  background: var(--nexus-surface) !important;
  padding: 20px !important;
  border-radius: 0 !important;
}

.ivu-form-item-label {
  color: var(--nexus-text-secondary) !important;
  font-family: var(--font-subheading, 'Inter', sans-serif) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  font-size: 11px !important;
  letter-spacing: 0.05em !important;
}

.ivu-modal .ivu-input {
  background: var(--nexus-bg) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  color: var(--nexus-text-primary) !important;
}

.ivu-modal .ivu-input:focus {
  border-color: var(--nexus-primary) !important;
  box-shadow: 3px 3px 0px rgba(var(--nexus-primary-rgb), 0.3) !important;
}

.ivu-modal .ivu-input-textarea textarea {
  background: var(--nexus-bg) !important;
  color: var(--nexus-text-primary) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
}

.ivu-radio-wrapper { color: var(--nexus-text-secondary) !important; }

.ivu-select-dropdown {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  box-shadow: 5px 5px 0px rgba(0, 0, 0, 0.5) !important;
}

.ivu-select-item {
  color: var(--nexus-text-secondary) !important;
  font-family: var(--font-body, 'JetBrains Mono', monospace) !important;
}

.ivu-select-item:hover {
  background: rgba(var(--nexus-primary-rgb), 0.12) !important;
  color: var(--nexus-primary) !important;
}

.ivu-select-item-selected {
  background: rgba(var(--nexus-primary-rgb), 0.2) !important;
  color: var(--nexus-primary) !important;
}

.ivu-form-item-error-tip {
  color: var(--nexus-danger) !important;
  font-family: var(--font-body, 'JetBrains Mono', monospace) !important;
  font-size: 12px !important;
}

.ivu-modal-close {
  color: var(--nexus-text-secondary) !important;
  &:hover { color: var(--nexus-primary) !important; }
}

body.modal-open .discussion-container {
  filter: blur(4px) !important;
  transition: filter 0.3s ease !important;
}
</style>

