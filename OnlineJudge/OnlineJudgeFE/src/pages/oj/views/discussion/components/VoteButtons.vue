<template>
  <div class="vote-buttons" :class="{ 'horizontal': horizontal }">
    <Button 
      :type="userVote === 1 ? 'primary' : 'default'"
      @click="handleVote(1)"
      class="vote-btn upvote"
      :disabled="!isAuthenticated"
      :title="isAuthenticated ? 'Upvote' : 'Login to vote'"
    >
      <span class="vote-icon">👍</span>
      <span class="vote-count">{{ upvoteCount }}</span>
    </Button>
    <Button 
      :type="userVote === -1 ? 'error' : 'default'"
      @click="handleVote(-1)"
      class="vote-btn downvote"
      :disabled="!isAuthenticated"
      :title="isAuthenticated ? 'Downvote' : 'Login to vote'"
    >
      <span class="vote-icon">👎</span>
      <span class="vote-count">{{ downvoteCount }}</span>
    </Button>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'VoteButtons',
  props: {
    upvoteCount: {
      type: Number,
      default: 0
    },
    downvoteCount: {
      type: Number,
      default: 0
    },
    userVote: {
      type: Number,
      default: 0 // 0 = no vote, 1 = upvote, -1 = downvote
    },
    horizontal: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated'])
  },
  methods: {
    handleVote (value) {
      if (!this.isAuthenticated) {
        this.$Message.warning('Please login to vote')
        return
      }
      
      // Toggle vote if clicking same button
      const voteValue = this.userVote === value ? 0 : value
      this.$emit('vote', voteValue)
    }
  }
}
</script>

<style scoped lang="less">
@nexus-text: #e0e6f0;
@nexus-border: rgba(100, 150, 255, 0.2);

.vote-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px;

  &.horizontal {
    flex-direction: row;
    gap: 12px;
    padding: 0;
  }

  .vote-btn {
    min-width: 65px;
    height: 44px;
    padding: 8px 12px;
    border-radius: 10px;
    transition: all 0.2s;
    background: rgba(40, 50, 70, 0.6) !important;
    border-color: @nexus-border !important;
    color: @nexus-text !important;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    .vote-icon {
      font-size: 18px;
      line-height: 1;
    }

    .vote-count {
      font-size: 14px;
      font-weight: 600;
      color: @nexus-text;
    }

    &:hover:not(:disabled) {
      transform: scale(1.05);
    }

    &.upvote:hover:not(:disabled) {
      border-color: #4caf50 !important;
      background: rgba(76, 175, 80, 0.2) !important;
    }

    &.downvote:hover:not(:disabled) {
      border-color: #f44336 !important;
      background: rgba(244, 67, 54, 0.2) !important;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  /deep/ .ivu-btn-primary {
    background: rgba(76, 175, 80, 0.4) !important;
    border-color: #4caf50 !important;
    
    .vote-count {
      color: #4caf50;
    }
  }
  
  /deep/ .ivu-btn-error {
    background: rgba(244, 67, 54, 0.4) !important;
    border-color: #f44336 !important;
    
    .vote-count {
      color: #f44336;
    }
  }
}
</style>
</style>
