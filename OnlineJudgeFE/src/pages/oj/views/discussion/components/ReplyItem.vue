<template>
  <div class="reply-item" :class="{ 'is-accepted': isAccepted }">
    <!-- Vote Section -->
    <VoteButtons :upvote-count="reply.upvote_count || 0" :downvote-count="reply.downvote_count || 0"
      :user-vote="reply.user_vote || 0" @vote="$emit('vote', $event)" />

    <!-- Main Content -->
    <div class="reply-main">
      <!-- Header -->
      <div class="reply-header">
        <Avatar size="small">{{ reply.author_name ? reply.author_name[0].toUpperCase() : 'U' }}</Avatar>
        <div class="author-info">
          <span class="author-name">{{ reply.author_name }}</span>
          <Tag v-if="isThreadAuthor" color="primary" size="small">Author</Tag>
          <Tag v-if="isAccepted" color="success" size="small">
            <Icon type="md-checkmark-circle" /> Accepted
          </Tag>
        </div>
        <div class="reply-meta">
          <span class="time">{{ formatTime(reply.created_at) }}</span>
          <span v-if="reply.is_edited" class="edited-badge" :title="`Edited ${formatTime(reply.edited_at)}`">
            <Icon type="md-create" /> edited
          </span>
        </div>
      </div>

      <!-- Content -->
      <div class="reply-content">
        <div class="markdown-content" v-html="renderMarkdown(reply.content)"></div>
      </div>

      <!-- Actions -->
      <div class="reply-actions">
        <Button size="small" icon="md-chatbubble" @click="$emit('reply', reply.id)" v-if="isAuthenticated">
          Reply
        </Button>
        <Button v-if="canAcceptReply" size="small" type="success" icon="md-checkmark"
          @click="$emit('accept', reply.id)">
          Accept Answer
        </Button>
        <Dropdown v-if="canEditReply" @on-click="handleAction" trigger="click">
          <Button size="small" icon="md-more"></Button>
          <DropdownMenu slot="list">
            <DropdownItem name="edit">Edit</DropdownItem>
            <DropdownItem name="delete" divided style="color: #ed4014">Delete</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>

      <!-- Child Replies -->
      <div v-if="reply.child_replies && reply.child_replies.length > 0" class="child-replies">
        <ReplyItem v-for="childReply in reply.child_replies" :key="childReply.id" :reply="childReply"
          :thread-author-id="threadAuthorId" :accepted-reply-id="acceptedReplyId"
          @vote="(voteValue) => $emit('vote-child', childReply.id, voteValue)" @reply="$emit('reply', $event)"
          @accept="$emit('accept', $event)" @edit="$emit('edit', $event)" @delete="$emit('delete', $event)" />
      </div>

      <!-- Show More Replies -->
      <div v-if="reply.child_replies_count > 0 && (!reply.child_replies || reply.child_replies.length === 0)"
        class="show-more-replies">
        <Button size="small" type="text" @click="loadChildReplies">
          Show {{ reply.child_replies_count }} {{ reply.child_replies_count === 1 ? 'reply' : 'replies' }}
        </Button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import moment from 'moment'
import VoteButtons from './VoteButtons.vue'
import MarkdownIt from 'markdown-it'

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
  name: 'ReplyItem',
  components: {
    VoteButtons
  },
  props: {
    reply: {
      type: Object,
      required: true
    },
    threadAuthorId: {
      type: Number,
      required: true
    },
    acceptedReplyId: {
      type: Number,
      default: null
    }
  },
  computed: {
    ...mapGetters(['user', 'isAuthenticated', 'isAdminRole']),
    isThreadAuthor() {
      return this.reply.author_id === this.threadAuthorId
    },
    isAccepted() {
      return this.reply.id === this.acceptedReplyId
    },
    canEditReply() {
      return this.user && (
        this.reply.author_id === this.user.id ||
        this.isAdminRole
      )
    },
    canAcceptReply() {
      return this.user &&
        this.user.id === this.threadAuthorId &&
        !this.acceptedReplyId &&
        !this.reply.parent_reply_id // Only top-level replies can be accepted
    }
  },
  methods: {
    handleAction(action) {
      if (action === 'edit') {
        this.$emit('edit', this.reply)
      } else if (action === 'delete') {
        this.$emit('delete', this.reply.id)
      }
    },
    loadChildReplies() {
      // TODO: Implement lazy loading of child replies
      this.$Message.info('Loading child replies...')
    },
    renderMarkdown(content) {
      return md.render(content || '')
    },
    formatTime(time) {
      return moment(time).fromNow()
    }
  }
}
</script>

<style scoped lang="less">
.reply-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  transition: all 0.2s;

  &.is-accepted {
    background: rgba(76, 175, 80, 0.05);
    border-color: rgba(76, 175, 80, 0.3);
  }

  &:hover {
    background: rgba(255, 255, 255, 0.04);
  }
}

.reply-main {
  flex: 1;
  min-width: 0;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;

  .author-info {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;

    .author-name {
      font-weight: 500;
    }
  }

  .reply-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);

    .edited-badge {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: help;
    }
  }
}

.reply-content {
  margin-bottom: 12px;

  .markdown-content {
    font-size: 14px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.85);

    /deep/ p {
      margin: 0 0 8px 0;

      &:last-child {
        margin-bottom: 0;
      }
    }

    /deep/ code {
      background: rgba(255, 255, 255, 0.1);
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }

    /deep/ pre {
      background: rgba(255, 255, 255, 0.05);
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 8px 0;

      code {
        background: none;
        padding: 0;
      }
    }
  }
}

.reply-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.child-replies {
  margin-top: 16px;
  padding-left: 16px;
  border-left: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.show-more-replies {
  margin-top: 8px;
}
</style>
