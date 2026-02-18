from django.conf import settings
from django.db import models
from utils.models import JSONField


class StudentActivity(models.Model):
    """Track significant student milestones for timeline"""
    
    ACTIVITY_TYPES = (
        ('FIRST_SUBMISSION', 'First Submission'),
        ('MILESTONE_10', 'Solved 10 Problems'),
        ('MILESTONE_50', 'Solved 50 Problems'),
        ('MILESTONE_100', 'Solved 100 Problems'),
        ('MILESTONE_200', 'Solved 200 Problems'),
        ('CONTEST_FIRST', 'First Contest Participation'),
        ('CONTEST_WIN', 'Contest Winner'),
        ('CONTEST_TOP10', 'Top 10 in Contest'),
        ('CONTEST_TOP3', 'Top 3 in Contest'),
        ('STREAK_7', '7 Day Streak'),
        ('STREAK_30', '30 Day Streak'),
        ('STREAK_100', '100 Day Streak'),
        ('INACTIVITY_7', '7 Days Inactive'),
        ('INACTIVITY_14', '14 Days Inactive'),
        ('INACTIVITY_30', '30 Days Inactive'),
        ('ACCURACY_DECLINE', 'Accuracy Declined'),
        ('ACCURACY_IMPROVE', 'Accuracy Improved'),
    )
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='activities')
    activity_type = models.CharField(max_length=30, choices=ACTIVITY_TYPES, db_index=True)
    description = models.CharField(max_length=255)
    metadata = JSONField(default=dict)  # Extra context (problem id, contest id, etc.)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['user', '-timestamp']),
            models.Index(fields=['activity_type', '-timestamp']),
        ]
        db_table = 'student_activity'
        verbose_name = 'Student Activity'
        verbose_name_plural = 'Student Activities'
    
    def __str__(self):
        return f"{self.user.username} - {self.get_activity_type_display()} - {self.timestamp.date()}"


class HealthAlert(models.Model):
    """Auto-generated performance alerts for students"""
    
    SEVERITY_CHOICES = (
        ('INFO', 'Information'),
        ('WARNING', 'Warning'),
        ('CRITICAL', 'Critical'),
    )
    
    ALERT_TYPES = (
        ('inactivity', 'Inactivity'),
        ('accuracy_decline', 'Accuracy Decline'),
        ('stuck_difficulty', 'Stuck on Same Difficulty'),
        ('contest_absence', 'Not Participating in Contests'),
        ('low_submission', 'Low Submission Rate'),
    )
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='health_alerts')
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, db_index=True)
    alert_type = models.CharField(max_length=50, choices=ALERT_TYPES, db_index=True)
    message = models.TextField()
    details = JSONField(default=dict)  # Additional context
    acknowledged = models.BooleanField(default=False, db_index=True)
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    acknowledged_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='acknowledged_alerts'
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    resolved = models.BooleanField(default=False)  # Auto-resolved when issue is fixed
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['severity', 'acknowledged']),
        ]
        db_table = 'health_alert'
        verbose_name = 'Health Alert'
        verbose_name_plural = 'Health Alerts'
    
    def __str__(self):
        return f"{self.get_severity_display()} - {self.user.username} - {self.alert_type}"
    
    def acknowledge(self, admin_user=None):
        """Mark alert as acknowledged"""
        from django.utils import timezone
        self.acknowledged = True
        self.acknowledged_at = timezone.now()
        self.acknowledged_by = admin_user
        self.save(update_fields=['acknowledged', 'acknowledged_at', 'acknowledged_by'])
