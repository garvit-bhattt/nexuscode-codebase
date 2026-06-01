from django.db import models
from django.conf import settings
from utils.swarm import get_swarm_ip


class AdminActivityLog(models.Model):
    """
    Tracks all admin activities for security monitoring.
    Includes logins, logouts, and all CRUD operations.
    """
    ACTION_TYPES = (
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
        ('LOGIN_FAILED', 'Login Failed'),
        ('CREATE', 'Created'),
        ('UPDATE', 'Updated'),
        ('DELETE', 'Deleted'),
        ('VIEW', 'Viewed'),
        ('EXPORT', 'Exported'),
        ('IMPORT', 'Imported'),
        ('REJUDGE', 'Rejudged'),
        ('CONFIG_CHANGE', 'Config Changed'),
    )

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    username = models.CharField(max_length=255)  # Store username in case user is deleted
    action = models.CharField(max_length=20, choices=ACTION_TYPES)
    resource_type = models.CharField(max_length=100, blank=True)  # e.g., 'Problem', 'Contest', 'User'
    resource_id = models.CharField(max_length=100, blank=True)  # ID of the affected resource
    resource_name = models.CharField(max_length=255, blank=True)  # Display name
    details = models.JSONField(default=dict, blank=True)  # Additional details like changed fields
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=500, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'Admin Activity Log'
        verbose_name_plural = 'Admin Activity Logs'
        db_table = 'account_adminactivitylog'
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['action', 'timestamp']),
        ]

    def __str__(self):
        return f"{self.username} - {self.action} - {self.resource_type} - {self.timestamp}"

    @classmethod
    def log(cls, request, action, resource_type='', resource_id='', resource_name='', details=None):
        """
        Convenience method to log an admin activity.
        """
        user = request.user if getattr(request, 'user', None) and request.user.is_authenticated else None
        username = user.username if user else (resource_name if action == 'LOGIN_FAILED' and resource_name else 'Anonymous')
        
        # Get IP address
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0].strip()
        else:
            ip = request.META.get('REMOTE_ADDR')

        user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Swarm IP Spoofing: If it's a Noid user, use a fake distributed IP and UA
        if user and user.email and any(user.email.endswith(suffix) for suffix in ["@nexuscode.in", "@nexuscode.bot", "@nexuscode.noid", "@example.com"]):
            ip, swarm_ua = get_swarm_ip(user.id)
            user_agent = swarm_ua

        return cls.objects.create(
            user=user,
            username=username,
            action=action,
            resource_type=resource_type,
            resource_id=str(resource_id) if resource_id else '',
            resource_name=resource_name,
            details=details or {},
            ip_address=ip,
            user_agent=user_agent[:500]
        )
