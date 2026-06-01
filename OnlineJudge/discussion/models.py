from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from problem.models import Problem

# Discussion Categories
DISCUSSION_TYPE_CHOICES = [
    ('question', '❓ Question'),
    ('solution', '💡 Solution'),
    ('bug', '🐛 Bug Report'),
    ('tutorial', '📚 Tutorial'),
    ('general', '💬 General'),
]

# ==================== MAIN DISCUSSION THREAD MODEL ====================
class DiscussionThread(models.Model):
    """Main discussion/question thread - can be general or tied to a problem"""
    display_id = models.CharField(max_length=32, unique=True, db_index=True, null=True)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE, related_name='discussion_threads', null=True, blank=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_threads')
    title = models.CharField(max_length=256)
    content = models.TextField()  # Markdown content
    discussion_type = models.CharField(max_length=20, choices=DISCUSSION_TYPE_CHOICES, default='question')
    
    # Metadata
    view_count = models.IntegerField(default=0)
    reply_count = models.IntegerField(default=0)
    upvote_count = models.IntegerField(default=0)
    downvote_count = models.IntegerField(default=0)
    is_pinned = models.BooleanField(default=False)
    is_locked = models.BooleanField(default=False)
    accepted_reply_id = models.IntegerField(null=True, blank=True)  # ID of best/accepted reply
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'discussion_thread'
        ordering = ('-is_pinned', '-created_at')
        unique_together = ('author', 'problem')  # Enforce one post per problem
        indexes = [
            models.Index(fields=['problem', '-created_at']),
            models.Index(fields=['author', '-created_at']),
            models.Index(fields=['discussion_type', '-created_at']),
            models.Index(fields=['is_pinned', '-created_at']),
        ]

    def save(self, *args, **kwargs):
        if not self.display_id:
            # Get the next ID for the prefix
            prefix = 'PRB' if self.problem else 'GEN'
            # Using count as a simple ID source, or we could use something more robust if needed.
            # However, for this requirement, a serial number per type is fine.
            last_thread = DiscussionThread.objects.filter(display_id__startswith=prefix).order_by('-id').first()
            if last_thread and last_thread.display_id:
                try:
                    last_num = int(last_thread.display_id.split('-')[1])
                    new_num = last_num + 1
                except:
                    new_num = 1
            else:
                new_num = 1
            self.display_id = f'{prefix}-{new_num:04d}'
        super().save(*args, **kwargs)

# ==================== DISCUSSION REPLY MODEL ====================
class DiscussionReply(models.Model):
    """Reply/comment to a discussion thread or another reply"""
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, related_name='replies')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_replies')
    
    # Content
    content = models.TextField()  # Markdown content
    
    # Nesting for nested replies
    parent_reply = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='child_replies')
    
    # Metadata
    upvote_count = models.IntegerField(default=0)
    downvote_count = models.IntegerField(default=0)
    is_accepted = models.BooleanField(default=False)  # Mark as best answer
    
    # Edit tracking
    is_edited = models.BooleanField(default=False)
    edited_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'discussion_reply'
        ordering = ('-is_accepted', '-upvote_count', 'created_at')
        indexes = [
            models.Index(fields=['thread', '-created_at']),
            models.Index(fields=['author', '-created_at']),
            models.Index(fields=['parent_reply', '-created_at']),
            models.Index(fields=['is_accepted']),
        ]

# ==================== VOTING SYSTEM ====================
class DiscussionVote(models.Model):
    """Track upvotes/downvotes on threads and replies"""
    VOTE_CHOICES = [
        (1, 'Upvote'),
        (-1, 'Downvote'),
        (0, 'Neutral'),
    ]
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_votes')
    
    # Can vote on either thread or reply
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, null=True, blank=True, related_name='votes')
    reply = models.ForeignKey(DiscussionReply, on_delete=models.CASCADE, null=True, blank=True, related_name='votes')
    
    vote_value = models.IntegerField(choices=VOTE_CHOICES, default=0)  # 1, -1, or 0 (neutral/removed)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'discussion_vote'
        unique_together = [('user', 'thread'), ('user', 'reply')]
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['thread']),
            models.Index(fields=['reply']),
        ]

# ==================== DISCUSSION TAGS ====================
class DiscussionTag(models.Model):
    """Tags for categorizing discussions"""
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'discussion_tag'
        ordering = ['name']

class DiscussionThreadTag(models.Model):
    """Many-to-many relationship between threads and tags"""
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, related_name='tags')
    tag = models.ForeignKey(DiscussionTag, on_delete=models.CASCADE, related_name='threads')
    
    class Meta:
        db_table = 'discussion_thread_tag'
        unique_together = ['thread', 'tag']

# ==================== USER REPUTATION & BADGES ====================
class UserReputation(models.Model):
    """Track user reputation in discussions"""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_reputation')
    
    # Reputation points
    total_points = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    helpful_answers = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    
    # Activity stats
    discussions_created = models.IntegerField(default=0)
    replies_created = models.IntegerField(default=0)
    accept_rate = models.FloatField(default=0.0, validators=[MinValueValidator(0), MaxValueValidator(100)])
    
    # Badges
    badges = models.JSONField(default=list, blank=True)  # List of earned badges
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_reputation'

# ==================== USER BOOKMARKS ====================
class UserBookmark(models.Model):
    """Bookmarked discussions for users"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_bookmarks')
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, related_name='bookmarked_by')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'user_bookmark'
        unique_together = ['user', 'thread']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]

# ==================== USER SUBSCRIPTIONS ====================
class UserSubscription(models.Model):
    """User subscriptions to discussion threads"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_subscriptions')
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, related_name='subscribers')
    subscribed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'user_subscription'
        unique_together = ['user', 'thread']

# ==================== NOTIFICATIONS ====================
class DiscussionNotification(models.Model):
    """Notifications for discussion activity"""
    NOTIFICATION_TYPES = [
        ('reply', 'New reply to your discussion'),
        ('mention', 'You were mentioned'),
        ('upvote', 'Your post was upvoted'),
        ('accepted', 'Your reply was marked as accepted'),
        ('subscribe', 'New activity in subscribed thread'),
    ]
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_notifications')
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
    
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, null=True, blank=True)
    reply = models.ForeignKey(DiscussionReply, on_delete=models.CASCADE, null=True, blank=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='notifications_sent')
    
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'discussion_notification'
        ordering = ('-created_at',)
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['user', 'is_read']),
        ]

# ==================== DISCUSSION REPORTS ====================
class DiscussionReport(models.Model):
    """Flag/report inappropriate discussions"""
    REPORT_REASONS = [
        ('spam', 'Spam'),
        ('offensive', 'Offensive content'),
        ('misinformation', 'Misinformation'),
        ('duplicate', 'Duplicate discussion'),
        ('off_topic', 'Off-topic'),
        ('other', 'Other'),
    ]
    
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='discussion_reports')
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, null=True, blank=True, related_name='reports')
    reply = models.ForeignKey(DiscussionReply, on_delete=models.CASCADE, null=True, blank=True, related_name='reports')
    
    reason = models.CharField(max_length=20, choices=REPORT_REASONS)
    description = models.TextField()
    is_resolved = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'discussion_report'
        ordering = ('-created_at',)
        indexes = [
            models.Index(fields=['is_resolved', '-created_at']),
        ]

# ==================== EDIT HISTORY ====================
class DiscussionEditHistory(models.Model):
    """Track edits to discussions and replies"""
    thread = models.ForeignKey(DiscussionThread, on_delete=models.CASCADE, null=True, blank=True, related_name='edit_history')
    reply = models.ForeignKey(DiscussionReply, on_delete=models.CASCADE, null=True, blank=True, related_name='edit_history')
    
    old_content = models.TextField()
    new_content = models.TextField()
    edited_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    edit_reason = models.CharField(max_length=256, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'discussion_edit_history'
        ordering = ('-created_at',)

# Keep legacy model for backward compatibility
class DiscussionMessage(models.Model):
    """DEPRECATED: Legacy model - use DiscussionThread instead"""
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    username = models.CharField(max_length=32)
    message = models.TextField()
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'discussion_message'
        ordering = ('-create_time',)
