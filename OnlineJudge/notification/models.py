from django.db import models
from django.conf import settings


class Notification(models.Model):
    """General notification system for all types of events"""
    NOTIFICATION_TYPES = [
        # Contest notifications
        ('contest_scheduled', 'New contest scheduled'),
        ('contest_starting', 'Contest starting soon'),
        ('contest_ended', 'Contest ended'),
        
        # Discussion notifications
        ('discussion_reply', 'New reply to your discussion'),
        ('discussion_upvote', 'Your discussion was upvoted'),
        ('discussion_mention', 'You were mentioned'),
        ('discussion_accepted', 'Your reply was accepted'),
        ('reply_to_reply', 'Reply to your comment'),
        ('reply_upvote', 'Your comment was upvoted'),
        
        # Post/View notifications
        ('post_viewed', 'Someone viewed your post'),
        ('post_liked', 'Someone liked your post'),
        
        # Problem notifications
        ('problem_solved', 'Someone solved your problem'),
        
        # System notifications
        ('system', 'System notification'),
        ('announcement', 'New announcement'),
    ]
    
    CATEGORY_CHOICES = [
        ('contest', 'Contest'),
        ('discussion', 'Discussion'),
        ('submission', 'Submission'),
        ('system', 'System'),
    ]
    
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='notifications'
    )
    notification_type = models.CharField(max_length=30, choices=NOTIFICATION_TYPES)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='system')
    
    # Notification content
    message = models.TextField(blank=True)
    
    # Actor - who triggered this notification
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='notifications_triggered'
    )
    
    # Related objects - direct foreign keys
    discussion_thread = models.ForeignKey(
        'discussion.DiscussionThread',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notifications'
    )
    discussion_reply = models.ForeignKey(
        'discussion.DiscussionReply',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notifications'
    )
    contest = models.ForeignKey(
        'contest.Contest',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notifications'
    )
    
    # Status
    is_read = models.BooleanField(default=False)
    is_seen = models.BooleanField(default=False)  # Seen in notification dropdown
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'notification'
        ordering = ('-created_at',)
        indexes = [
            models.Index(fields=['recipient', '-created_at']),
            models.Index(fields=['recipient', 'is_read']),
            models.Index(fields=['recipient', 'is_seen']),
            models.Index(fields=['notification_type']),
        ]
    
    def __str__(self):
        return f"{self.recipient.username}: {self.notification_type}"
    
    def get_action_url(self):
        """Generate URL based on notification type and related objects"""
        if self.discussion_thread:
            return f'/discussion/{self.discussion_thread.id}'
        if self.contest:
            return f'/contest/{self.contest.id}'
        return '/'


class NotificationPreference(models.Model):
    """User preferences for notifications"""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notification_preferences'
    )
    
    # Enable/disable by category
    contest_notifications = models.BooleanField(default=True)
    discussion_notifications = models.BooleanField(default=True)
    submission_notifications = models.BooleanField(default=True)
    system_notifications = models.BooleanField(default=True)
    
    # Email notifications (future feature)
    email_notifications = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'notification_preference'
