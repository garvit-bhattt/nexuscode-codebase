from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    DiscussionThread, DiscussionReply, DiscussionVote, DiscussionTag,
    DiscussionThreadTag, UserReputation, UserBookmark, UserSubscription,
    DiscussionNotification, DiscussionReport, DiscussionEditHistory,
    DiscussionMessage
)

# ==================== BASIC SERIALIZERS ====================

class DiscussionTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscussionTag
        fields = ['id', 'name', 'description']

class DiscussionThreadTagSerializer(serializers.ModelSerializer):
    """Serializer for the join table - extracts the actual tag data"""
    id = serializers.IntegerField(source='tag.id')
    name = serializers.CharField(source='tag.name')
    description = serializers.CharField(source='tag.description')
    
    class Meta:
        model = DiscussionThreadTag
        fields = ['id', 'name', 'description']

class UserReputationSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserReputation
        fields = ['total_points', 'helpful_answers', 'discussions_created', 'replies_created', 'accept_rate', 'badges']

# ==================== REPLY SERIALIZER ====================

class DiscussionReplyListSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    author_id = serializers.IntegerField(source='author.id', read_only=True)
    author_reputation = serializers.SerializerMethodField()
    user_vote = serializers.SerializerMethodField()
    child_replies_count = serializers.SerializerMethodField()
    
    class Meta:
        model = DiscussionReply
        fields = [
            'id', 'content', 'author_name', 'author_id', 'author_reputation',
            'upvote_count', 'downvote_count', 'user_vote', 'is_accepted',
            'is_edited', 'edited_at', 'created_at', 'child_replies_count',
            'parent_reply'
        ]
    
    def get_author_reputation(self, obj):
        try:
            rep = obj.author.discussion_reputation
            return UserReputationSerializer(rep).data
        except:
            return None
    
    def get_user_vote(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                vote = obj.votes.get(user=request.user)
                return vote.vote_value
            except:
                return 0
        return 0
    
    def get_child_replies_count(self, obj):
        return obj.child_replies.count()

class DiscussionReplyCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscussionReply
        fields = ['content', 'parent_reply']
        extra_kwargs = {
            'parent_reply': {'required': False, 'allow_null': True}
        }

class DiscussionReplyDetailSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    author_id = serializers.IntegerField(source='author.id', read_only=True)
    author_reputation = serializers.SerializerMethodField()
    user_vote = serializers.SerializerMethodField()
    child_replies = DiscussionReplyListSerializer(many=True, read_only=True, source='child_replies.all')
    edit_history = serializers.SerializerMethodField()
    
    class Meta:
        model = DiscussionReply
        fields = [
            'id', 'content', 'author_name', 'author_id', 'author_reputation',
            'upvote_count', 'downvote_count', 'user_vote', 'is_accepted',
            'is_edited', 'edited_at', 'created_at', 'child_replies',
            'parent_reply', 'edit_history'
        ]
    
    def get_author_reputation(self, obj):
        try:
            rep = obj.author.discussion_reputation
            return UserReputationSerializer(rep).data
        except:
            return None
    
    def get_user_vote(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                vote = obj.votes.get(user=request.user)
                return vote.vote_value
            except:
                return 0
        return 0
    
    def get_edit_history(self, obj):
        history = obj.edit_history.all()[:5]  # Last 5 edits
        return EditHistorySerializer(history, many=True).data

# ==================== THREAD SERIALIZERS ====================

class DiscussionThreadListSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    author_id = serializers.IntegerField(source='author.id', read_only=True)
    problem_title = serializers.SerializerMethodField()
    problem_id = serializers.SerializerMethodField()
    tags = DiscussionThreadTagSerializer(many=True, read_only=True)
    author_reputation = serializers.SerializerMethodField()
    user_vote = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    is_subscribed = serializers.SerializerMethodField()
    
    class Meta:
        model = DiscussionThread
        fields = [
            'id', 'display_id', 'title', 'content', 'discussion_type', 'author_name', 'author_id',
            'author_reputation', 'problem_id', 'problem_title', 'view_count',
            'reply_count', 'upvote_count', 'downvote_count', 'user_vote', 'is_pinned', 'is_locked',
            'accepted_reply_id', 'created_at', 'updated_at', 'tags',
            'is_bookmarked', 'is_subscribed'
        ]
    
    def get_author_reputation(self, obj):
        try:
            rep = obj.author.discussion_reputation
            return UserReputationSerializer(rep).data
        except:
            return None
    
    def get_user_vote(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                vote = obj.votes.get(user=request.user)
                return vote.vote_value
            except:
                return 0
        return 0
    
    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return UserBookmark.objects.filter(user=request.user, thread=obj).exists()
        return False
    
    def get_is_subscribed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return UserSubscription.objects.filter(user=request.user, thread=obj).exists()
        return False
    
    def get_problem_id(self, obj):
        if obj.problem:
            return obj.problem._id
        return None
    
    def get_problem_title(self, obj):
        if obj.problem:
            return obj.problem.title
        return None

class DiscussionThreadCreateSerializer(serializers.ModelSerializer):
    tags = serializers.PrimaryKeyRelatedField(queryset=DiscussionTag.objects.all(), many=True, required=False)
    
    class Meta:
        model = DiscussionThread
        fields = ['title', 'content', 'discussion_type', 'tags']

class DiscussionThreadDetailSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    author_id = serializers.IntegerField(source='author.id', read_only=True)
    problem_title = serializers.SerializerMethodField()
    problem_id = serializers.SerializerMethodField()
    
    replies = serializers.SerializerMethodField()
    tags = DiscussionThreadTagSerializer(many=True, read_only=True)
    author_reputation = serializers.SerializerMethodField()
    user_vote = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    is_subscribed = serializers.SerializerMethodField()
    edit_history = serializers.SerializerMethodField()
    
    class Meta:
        model = DiscussionThread
        fields = [
            'id', 'display_id', 'title', 'content', 'discussion_type', 'author_name', 'author_id',
            'author_reputation', 'problem_id', 'problem_title', 'view_count',
            'reply_count', 'upvote_count', 'downvote_count', 'user_vote', 'is_pinned', 'is_locked',
            'accepted_reply_id', 'created_at', 'updated_at', 'tags',
            'is_bookmarked', 'is_subscribed', 'replies', 'edit_history'
        ]
    
    def get_replies(self, obj):
        # Get root-level replies (no parent)
        root_replies = obj.replies.filter(parent_reply__isnull=True)
        return DiscussionReplyDetailSerializer(
            root_replies, many=True, context=self.context
        ).data
    
    def get_author_reputation(self, obj):
        try:
            rep = obj.author.discussion_reputation
            return UserReputationSerializer(rep).data
        except:
            return None
    
    def get_user_vote(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                vote = obj.votes.get(user=request.user)
                return vote.vote_value
            except:
                return 0
        return 0
    
    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return UserBookmark.objects.filter(user=request.user, thread=obj).exists()
        return False
    
    def get_is_subscribed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return UserSubscription.objects.filter(user=request.user, thread=obj).exists()
        return False
    
    def get_problem_id(self, obj):
        if obj.problem:
            return obj.problem._id
        return None
    
    def get_problem_title(self, obj):
        if obj.problem:
            return obj.problem.title
        return None
    
    def get_edit_history(self, obj):
        history = obj.edit_history.all()[:5]
        return EditHistorySerializer(history, many=True).data

# ==================== VOTING SERIALIZER ====================

class DiscussionVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscussionVote
        fields = ['id', 'user', 'vote_value', 'created_at']

# ==================== NOTIFICATION SERIALIZERS ====================

class DiscussionNotificationSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source='actor.username', read_only=True)
    thread_title = serializers.CharField(source='thread.title', read_only=True, allow_null=True)
    
    class Meta:
        model = DiscussionNotification
        fields = [
            'id', 'notification_type', 'thread', 'thread_title', 'reply',
            'actor_name', 'is_read', 'created_at'
        ]

# ==================== REPORT SERIALIZER ====================

class DiscussionReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscussionReport
        fields = ['id', 'reason', 'description', 'is_resolved', 'created_at']

# ==================== EDIT HISTORY SERIALIZER ====================

class EditHistorySerializer(serializers.ModelSerializer):
    editor_name = serializers.CharField(source='edited_by.username', read_only=True)
    
    class Meta:
        model = DiscussionEditHistory
        fields = ['id', 'old_content', 'new_content', 'editor_name', 'edit_reason', 'created_at']

# ==================== LEGACY SERIALIZER ====================

class DiscussionMessageSerializer(serializers.ModelSerializer):
    """DEPRECATED: Use DiscussionThreadListSerializer instead"""
    problem_id = serializers.CharField(source='problem._id', read_only=True)
    problem_title = serializers.CharField(source='problem.title', read_only=True)

    class Meta:
        model = DiscussionMessage
        fields = ['id', 'problem_id', 'problem_title', 'username', 'message', 'create_time']
