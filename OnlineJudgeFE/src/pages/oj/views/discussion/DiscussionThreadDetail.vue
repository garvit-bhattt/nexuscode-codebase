<template>
  <div class="discussion-detail-container">
    <div class="page-content">
      <!-- Main Column: Thread & Replies -->
      <div class="main-column nexus-glass-card">
        <div class="glass-inner-padding">
          <!-- Back Button -->
          <div class="breadcrumb">
            <Button icon="md-arrow-back" @click="$router.push({ name: 'discussion-list' })" type="text">Back to
              Discussions</Button>
          </div>

          <!-- Loading State -->
          <div v-if="loading" style="text-align: center; padding: 60px;">
            <Spin size="large"></Spin>
            <p style="margin-top: 20px; color: #666;">Loading discussion...</p>
          </div>

          <!-- Thread Header -->
          <div v-else-if="thread" class="thread-header">
            <div class="thread-status-badges">
              <Tag v-if="thread.is_pinned" color="warning">
                <Icon type="md-pin" /> Pinned
              </Tag>
              <Tag v-if="thread.is_locked" color="error">
                <Icon type="md-lock" /> Locked
              </Tag>
              <Tag v-if="thread.accepted_reply_id" color="success">
                <Icon type="md-checkmark-circle" /> Solved
              </Tag>
              <Tag :color="getTypeColor(thread.discussion_type)">{{ thread.discussion_type }}</Tag>
            </div>

            <h1 class="thread-title">{{ thread.title }}</h1>

            <div class="thread-tags">
              <Tag v-for="tag in thread.tags" :key="tag.id" class="tag-item">{{ tag.name }}</Tag>
            </div>

            <div class="thread-meta">
              <Avatar class="author-avatar">{{ thread.author_name ? thread.author_name[0].toUpperCase() : 'U' }}
              </Avatar>
              <div class="author-info">
                <div class="author-name">{{ thread.author_name }}</div>
                <div class="thread-stats">
                  <span>
                    <Icon type="md-time" /> {{ formatTime(thread.created_at) }}
                  </span>
                  <span>
                    <Icon type="md-eye" /> {{ thread.view_count }} views
                  </span>
                  <span>
                    <Icon type="md-chatbubbles" /> {{ thread.reply_count }} replies
                  </span>
                </div>
              </div>

              <div class="thread-actions" v-if="isAuthenticated">
                <Button @click="handleBookmark" :type="thread.is_bookmarked ? 'primary' : 'default'" icon="md-bookmark">
                  {{ thread.is_bookmarked ? 'Bookmarked' : 'Bookmark' }}
                </Button>
                <Button @click="handleSubscribe" :type="thread.is_subscribed ? 'primary' : 'default'"
                  icon="md-notifications">
                  {{ thread.is_subscribed ? 'Subscribed' : 'Subscribe' }}
                </Button>
                <Dropdown v-if="canEditThread" @on-click="handleThreadAction">
                  <Button icon="md-more">
                    <Icon type="ios-arrow-down"></Icon>
                  </Button>
                  <DropdownMenu slot="list">
                    <DropdownItem name="edit">Edit</DropdownItem>
                    <DropdownItem name="delete" divided style="color: #ed4014">Delete</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
            </div>
          </div>

          <div v-if="!loading && thread" class="nexus-divider"></div>

          <!-- Thread Content -->
          <div v-if="!loading && thread" class="thread-content">
            <div class="content-body">
              <div class="markdown-content" v-html="renderMarkdown(thread.content)"></div>
              <div v-if="thread.problem_id" class="related-problem">
                <div class="nexus-divider-with-text"><span>Related Problem</span></div>
                <Button @click="gotoProblem(thread.problem_id)" type="primary" ghost>
                  <Icon type="md-link" /> Problem: {{ thread.problem_title }}
                </Button>
              </div>
              <!-- Vote Section - Below Content -->
              <div class="thread-vote-section">
                <span class="vote-label">Was this helpful?</span>
                <VoteButtons :upvote-count="thread.upvote_count || 0" :downvote-count="thread.downvote_count || 0"
                  :user-vote="thread.user_vote || 0" :horizontal="true"
                  @vote="handleVote('thread', thread.id, $event)" />
              </div>
            </div>
          </div>

          <div class="nexus-divider"></div>

          <!-- Replies Section -->
          <div class="replies-section">
            <h3 class="replies-title">
              <Icon type="md-chatbubbles" /> {{ (thread && thread.reply_count) || 0 }} Replies
            </h3>

            <!-- Reply Form -->
            <div v-if="isAuthenticated && thread && !thread.is_locked" class="reply-form">
              <Form :model="replyForm">
                <FormItem>
                  <Input v-model="replyForm.content" type="textarea" :autosize="{ minRows: 4, maxRows: 20 }"
                    placeholder="Write your reply... (Markdown supported)" class="reply-textarea" />
                </FormItem>
                <FormItem>
                  <Button type="primary" @click="handleCreateReply(null)" :loading="submitting" icon="md-send">
                    Post Reply
                  </Button>
                </FormItem>
              </Form>
            </div>

            <Alert v-if="thread && thread.is_locked" type="warning" show-icon>
              This discussion is locked. No new replies can be added.
            </Alert>

            <!-- Replies List -->
            <div class="replies-list">
              <ReplyItem v-for="reply in replies" :key="reply.id" :reply="reply"
                :thread-author-id="thread && thread.author_id" :accepted-reply-id="thread && thread.accepted_reply_id"
                @vote="handleVote('reply', reply.id, $event)" @reply="handleReplyToReply" @accept="handleAcceptReply"
                @edit="handleEditReply" @delete="handleDeleteReply" />
            </div>

            <!-- Load More Replies -->
            <div v-if="hasMoreReplies" class="load-more">
              <Button @click="loadMoreReplies" :loading="loadingReplies" long>Load More Replies</Button>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="sidebar-column">
        <!-- Author Reputation -->
        <div class="nexus-glass-card" v-if="thread">
          <div class="glass-inner-padding">
            <h3 class="sidebar-title">Author</h3>
            <div class="author-card">
              <Avatar size="large">{{ thread.author_name ? thread.author_name[0].toUpperCase() : 'U' }}</Avatar>
              <div class="author-details">
                <div class="author-username">{{ thread.author_name }}</div>
                <div class="reputation-score">
                  <Icon type="md-star" /> {{ (thread.author_reputation && thread.author_reputation.total_points) || 0 }}
                  points
                </div>
                <div class="author-stats">
                  <div>{{ (thread.author_reputation && thread.author_reputation.discussions_created) || 0 }} discussions
                  </div>
                  <div>{{ (thread.author_reputation && thread.author_reputation.helpful_answers) || 0 }} helpful answers
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Similar Discussions -->
        <div class="nexus-glass-card">
          <div class="glass-inner-padding">
            <h3 class="sidebar-title">Similar Discussions</h3>
            <div class="similar-list">
              <div v-for="item in similarThreads" :key="item.id" class="similar-item" @click="goToThread(item.id)">
                <div class="similar-title">{{ item.title }}</div>
                <div class="similar-meta">{{ item.reply_count }} replies</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Thread Modal -->
    <Modal v-model="showEditModal" title="Edit Discussion" width="700" :footer-hide="true">
      <Form ref="editForm" :model="editForm" label-position="top">
        <FormItem label="Title">
          <Input v-model="editForm.title" placeholder="Enter title" :maxlength="256" show-word-limit />
        </FormItem>
        <FormItem label="Content">
          <Input v-model="editForm.content" type="textarea" :rows="8" placeholder="Enter content" />
        </FormItem>
        <FormItem label="Edit Reason (Optional)">
          <Input v-model="editForm.edit_reason" placeholder="Why are you editing?" />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="handleUpdateThread" :loading="submitting" long>Save Changes</Button>
        </FormItem>
      </Form>
    </Modal>

    <!-- Reply Modal (for nested replies) -->
    <Modal v-model="showReplyModal" title="Reply" width="600" :footer-hide="true">
      <Form :model="nestedReplyForm">
        <FormItem>
          <Input v-model="nestedReplyForm.content" type="textarea" :rows="6"
            placeholder="Write your reply... (Markdown supported)" />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="handleCreateNestedReply" :loading="submitting" long>Post Reply</Button>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script>
import api from '@oj/api'
import { mapGetters } from 'vuex'
import moment from 'moment'
import VoteButtons from './components/VoteButtons.vue'
import ReplyItem from './components/ReplyItem.vue'
import MarkdownIt from 'markdown-it'
import DiscussionWebSocket from '@/pages/oj/utils/discussionWebSocket'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true
})

// Prevent XSS via javascript: links
md.validateLink = function (url) {
  const str = url.trim().toLowerCase()
  return str.indexOf('javascript:') !== 0 && str.indexOf('vbscript:') !== 0 && str.indexOf('data:') !== 0
}

export default {
  name: 'DiscussionThreadDetail',
  components: {
    VoteButtons,
    ReplyItem
  },
  data() {
    return {
      thread: null,
      replies: [],
      similarThreads: [],
      loadingReplies: false,
      submitting: false,
      showEditModal: false,
      showReplyModal: false,
      replyForm: {
        content: ''
      },
      editForm: {
        title: '',
        content: '',
        edit_reason: ''
      },
      ws: null,
      nestedReplyForm: {
        content: '',
        parent_reply_id: null
      },
      hasMoreReplies: false,
      loading: true
    }
  },
  computed: {
    ...mapGetters(['user', 'isAuthenticated']),
    canEditThread() {
      return this.thread && this.user && (
        this.thread.author_id === this.user.id || this.isAdminRole
      )
    }
  },
  mounted() {
    this.fetchThread()
    this.fetchSimilarThreads()
    this.initWebSocket()
  },
  beforeDestroy() {
    if (this.ws) {
      this.ws.disconnect()
    }
  },
  methods: {
    initWebSocket() {
      const threadId = this.$route.params.id
      this.ws = new DiscussionWebSocket(threadId)

      this.ws.on('vote_update', (data) => {

        if (data.thread_id) {
          // Update thread votes
          if (this.thread && this.thread.id === parseInt(data.thread_id)) {
            this.thread.upvote_count = data.upvote_count
            this.thread.downvote_count = data.downvote_count
          }
        } else if (data.reply_id) {
          // Update reply votes
          this.updateReplyVotes(data.reply_id, data.upvote_count, data.downvote_count)
        }
      })

      this.ws.on('reply_created', (data) => {

        // Add new reply to the list
        if (!data.parent_reply) {
          this.replies.push(data)
          if (this.thread) {
            this.thread.reply_count += 1
          }
        }
      })

      this.ws.connect()
    },
    updateReplyVotes(replyId, upvoteCount, downvoteCount) {
      const updateRecursive = (replies) => {
        for (const reply of replies) {
          if (reply.id === parseInt(replyId)) {
            reply.upvote_count = upvoteCount
            reply.downvote_count = downvoteCount
            return true
          }
          if (reply.child_replies && reply.child_replies.length > 0) {
            if (updateRecursive(reply.child_replies)) {
              return true
            }
          }
        }
        return false
      }
      updateRecursive(this.replies)
    },
    async fetchThread() {
      this.loading = true
      try {
        const res = await api.getDiscussionThread(this.$route.params.id)

        if (res.data && res.data.data) {
          this.thread = res.data.data
          this.replies = this.thread.replies || []
        } else if (res.data) {
          this.thread = res.data
          this.replies = this.thread.replies || []
        }
      } catch (err) {
        console.error('Error loading discussion:', err)
        this.$Message.error('Failed to load discussion')
      } finally {
        this.loading = false
      }
    },
    async fetchSimilarThreads() {
      try {
        const res = await api.getDiscussionThreads({ limit: 5, sort: 'popular' })
        this.similarThreads = res.data.data.results.filter(t => t.id !== parseInt(this.$route.params.id)).slice(0, 3)
      } catch (err) {
        console.error('Failed to load similar threads')
      }
    },
    async handleCreateReply(parentId = null) {
      if (!this.replyForm.content.trim()) {
        this.$Message.warning('Reply content cannot be empty')
        return
      }

      this.submitting = true
      try {
        const data = {
          content: this.replyForm.content,
          parent_reply_id: parentId
        }
        await api.createDiscussionReply(this.thread.id, data)
        this.$Message.success('Reply posted successfully!')
        this.replyForm.content = ''
        // WebSocket will add the reply automatically
      } catch (err) {
        this.$Message.error((err.data && err.data.error) || 'Failed to post reply')
      } finally {
        this.submitting = false
      }
    },
    async handleCreateNestedReply() {
      if (!this.nestedReplyForm.content.trim()) {
        this.$Message.warning('Reply content cannot be empty')
        return
      }

      this.submitting = true
      try {
        const data = {
          content: this.nestedReplyForm.content,
          parent_reply_id: this.nestedReplyForm.parent_reply_id
        }
        await api.createDiscussionReply(this.thread.id, data)
        this.$Message.success('Reply posted successfully!')
        this.showReplyModal = false
        this.nestedReplyForm.content = ''
        this.nestedReplyForm.parent_reply_id = null
        // WebSocket will add the reply automatically
      } catch (err) {
        this.$Message.error((err.data && err.data.error) || 'Failed to post reply')
      } finally {
        this.submitting = false
      }
    },
    async handleVote(type, id, voteValue) {


      if (!this.isAuthenticated) {
        this.$Message.warning('Please login to vote')
        return
      }

      try {
        const data = {
          vote_value: voteValue
        }
        if (type === 'thread') {
          data.thread_id = id
        } else {
          data.reply_id = id
        }

        const response = await api.voteDiscussion(data)

        // WebSocket will update the counts automatically
      } catch (err) {
        console.error('Vote error:', err)
        this.$Message.error('Failed to vote')
      }
    },
    async handleBookmark() {
      try {
        const res = await api.toggleBookmark(this.thread.id)
        this.thread.is_bookmarked = res.data.data.bookmarked
        this.$Message.success(this.thread.is_bookmarked ? 'Bookmarked' : 'Bookmark removed')
      } catch (err) {
        this.$Message.error('Failed to update bookmark')
      }
    },
    async handleSubscribe() {
      try {
        const res = await api.toggleSubscription(this.thread.id)
        this.thread.is_subscribed = res.data.data.subscribed
        this.$Message.success(this.thread.is_subscribed ? 'Subscribed' : 'Unsubscribed')
      } catch (err) {
        this.$Message.error('Failed to update subscription')
      }
    },
    handleThreadAction(action) {
      if (action === 'edit') {
        this.editForm.title = this.thread.title
        this.editForm.content = this.thread.content
        this.showEditModal = true
      } else if (action === 'delete') {
        this.$Modal.confirm({
          title: 'Delete Discussion',
          content: 'Are you sure you want to delete this discussion? This action cannot be undone.',
          onOk: async () => {
            try {
              await api.deleteDiscussionThread(this.thread.id)
              this.$Message.success('Discussion deleted')
              this.$router.push({ name: 'discussion-list' })
            } catch (err) {
              this.$Message.error('Failed to delete discussion')
            }
          }
        })
      }
    },
    async handleUpdateThread() {
      this.submitting = true
      try {
        await api.updateDiscussionThread(this.thread.id, this.editForm)
        this.$Message.success('Discussion updated successfully!')
        this.showEditModal = false
        this.fetchThread()
      } catch (err) {
        this.$Message.error('Failed to update discussion')
      } finally {
        this.submitting = false
      }
    },
    handleReplyToReply(replyId) {
      this.nestedReplyForm.parent_reply_id = replyId
      this.showReplyModal = true
    },
    async handleAcceptReply(replyId) {
      this.$Modal.confirm({
        title: 'Accept Answer',
        content: 'Mark this reply as the accepted answer?',
        onOk: async () => {
          try {
            await api.updateDiscussionThread(this.thread.id, { accepted_reply_id: replyId })
            this.$Message.success('Answer accepted!')
            this.fetchThread()
          } catch (err) {
            this.$Message.error('Failed to accept answer')
          }
        }
      })
    },
    async handleEditReply(reply) {
      // Implement reply editing
      this.$Message.info('Reply editing coming soon')
    },
    async handleDeleteReply(replyId) {
      this.$Modal.confirm({
        title: 'Delete Reply',
        content: 'Are you sure you want to delete this reply?',
        onOk: async () => {
          try {
            await api.deleteDiscussionReply(replyId)
            this.$Message.success('Reply deleted')
            this.fetchThread()
          } catch (err) {
            this.$Message.error('Failed to delete reply')
          }
        }
      })
    },
    loadMoreReplies() {
      // Implement pagination
    },
    goToThread(id) {
      this.$router.push({ name: 'discussion-detail', params: { id } })
      this.fetchThread()
    },
    gotoProblem(id) {
      this.$router.push({ name: 'problem-details', params: { problemID: id } })
    },
    renderMarkdown(content) {
      return md.render(content || '')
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
    }
  }
}
</script>

<style scoped lang="less">
@nexus-bg: transparent;
@nexus-card-bg: var(--pro-bg-card);
@nexus-border: var(--pro-border);
@nexus-text: var(--nexus-text-primary);
@nexus-text-muted: rgba(255, 255, 255, 0.6);
@nexus-accent: var(--nexus-primary);
@nexus-accent-hover: var(--nexus-primary);

.discussion-detail-container {
  margin-top: 82px;
  padding: 24px 20px 20px;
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
  &.nexus-glass-card {
    background: var(--pro-bg-card);
    backdrop-filter: blur(var(--nexus-blur));
    border: var(--nexus-border-width) solid var(--pro-border);
    border-radius: 20px;
  }
}

.sidebar-column {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 1024px) {
    display: none;
  }
}

.glass-inner-padding {
  padding: 24px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.thread-header {
  .thread-status-badges {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .thread-title {
    font-size: 28px;
    font-weight: 600;
    margin: 0 0 12px 0;
    line-height: 1.3;
  }

  .thread-tags {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .thread-meta {
    display: flex;
    align-items: center;
    gap: 12px;

    .author-avatar {
      flex-shrink: 0;
    }

    .author-info {
      flex: 1;

      .author-name {
        font-weight: 500;
        margin-bottom: 4px;
      }

      .thread-stats {
        display: flex;
        gap: 16px;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.6);

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }

    .thread-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.thread-content {
  margin: 24px 0;

  .content-body {
    .markdown-content {
      font-size: 15px;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.85);
    }

    .related-problem {
      margin-top: 24px;
    }

    .thread-vote-section {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-top: 24px;
      padding: 16px 20px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 8px;
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);

      .vote-label {
        color: rgba(255, 255, 255, 0.6);
        font-size: 14px;
        font-weight: 500;
      }
    }
  }
}

.replies-section {
  .replies-title {
    font-size: 20px;
    font-weight: 600;
    margin: 0 0 20px 0;
  }

  .reply-form {
    margin-bottom: 24px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 12px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);

    .reply-textarea {
      width: 100%;
      min-height: 120px;

      /deep/ textarea {
        width: 100% !important;
        min-height: 120px !important;
        padding: 12px 16px !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        background: rgba(30, 40, 60, 0.6) !important;
        border: var(--nexus-border-width) solid rgba(100, 150, 255, 0.2) !important;
        border-radius: 8px !important;
        color: #e0e6f0 !important;
        resize: none !important;
        transition: border-color 0.2s, box-shadow 0.2s !important;

        &:focus {
          border-color: #4a90d9 !important;
          box-shadow: 0 0 0 3px rgba(74, 144, 217, 0.15) !important;
        }

        &::placeholder {
          color: rgba(255, 255, 255, 0.4) !important;
        }
      }
    }

    .ivu-form-item {
      margin-bottom: 16px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  .replies-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .load-more {
    margin-top: 20px;
  }
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.author-card {
  display: flex;
  gap: 12px;

  .author-details {
    flex: 1;

    .author-username {
      font-weight: 500;
      margin-bottom: 4px;
    }

    .reputation-score {
      color: #409eff;
      margin-bottom: 8px;
    }

    .author-stats {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);

      div {
        margin-bottom: 2px;
      }
    }
  }
}

.similar-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.similar-item {
  padding: 12px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    transform: translateX(4px);
  }

  .similar-title {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .similar-meta {
    font-size: 12px;
    color: @nexus-text-muted;
  }
}

// Dark mode overrides for iView components
:deep(.ivu-tag) {
  background: rgba(64, 158, 255, 0.15) !important;
  border-color: rgba(64, 158, 255, 0.3) !important;
  color: @nexus-text !important;
}

:deep(.ivu-tag-default) {
  background: rgba(100, 120, 150, 0.2) !important;
  border-color: rgba(100, 120, 150, 0.3) !important;
}

:deep(.ivu-tag-blue) {
  background: rgba(64, 158, 255, 0.2) !important;
  border-color: rgba(64, 158, 255, 0.4) !important;
  color: #66b1ff !important;
}

:deep(.ivu-tag-warning) {
  background: rgba(250, 173, 20, 0.2) !important;
  border-color: rgba(250, 173, 20, 0.4) !important;
  color: #ffc53d !important;
}

:deep(.ivu-tag-error) {
  background: rgba(255, 77, 79, 0.2) !important;
  border-color: rgba(255, 77, 79, 0.4) !important;
  color: #ff7875 !important;
}

:deep(.ivu-tag-success) {
  background: rgba(82, 196, 26, 0.2) !important;
  border-color: rgba(82, 196, 26, 0.4) !important;
  color: #95de64 !important;
}

:deep(.ivu-input) {
  background: rgba(20, 30, 50, 0.6) !important;
  border-color: @nexus-border !important;
  color: @nexus-text !important;
}

:deep(.ivu-input-wrapper) textarea {
  background: rgba(20, 30, 50, 0.6) !important;
  border-color: @nexus-border !important;
  color: @nexus-text !important;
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

:deep(.ivu-divider) {
  background: @nexus-border !important;
}

:deep(.ivu-avatar) {
  background: @nexus-accent !important;
  color: white !important;
}

.markdown-content {
  color: @nexus-text;
  line-height: 1.7;

  p {
    margin-bottom: 1em;
  }

  code {
    background: rgba(64, 158, 255, 0.1);
    padding: 2px 6px;
    border-radius: 4px;
    color: @nexus-accent;
  }

  pre {
    background: rgba(0, 0, 0, 0.3);
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
  }
}

.nexus-divider {
  height: 1px;
  width: 100%;
  background: rgba(255, 255, 255, 0.1);
  margin: 24px 0;
}

.nexus-divider-with-text {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 24px 0;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: rgba(255, 255, 255, 0.1);
  }

  span {
    padding: 0 16px;
  }
}
</style>
