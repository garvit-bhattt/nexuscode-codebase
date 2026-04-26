import uuid
from django.db import models
from account.models import User
from problem.models import Problem
from utils.models import JSONField
from utils.jitsi import resolve_jitsi_domain

class NexusProject(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.TextField(default="Untitled Project")
    description = models.TextField(null=True, blank=True)
    
    # Link to a problem if this is a solution draft
    problem = models.ForeignKey(Problem, null=True, blank=True, on_delete=models.SET_NULL)
    
    language = models.TextField()
    code = models.TextField()
    
    # Store custom configurations (e.g. editor theme, font size, etc.)
    settings = JSONField(default=dict)
    
    create_time = models.DateTimeField(auto_now_add=True)
    last_update_time = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "nexus_project"
        ordering = ("-last_update_time",)

    def __str__(self):
        return f"{self.title} ({self.user.username})"

class JitsiRoom(models.Model):
    name = models.TextField(null=True, blank=True)
    room_hash = models.CharField(max_length=256, unique=True, default=uuid.uuid4)
    domain = models.TextField(default="meet.jit.si")
    is_active = models.BooleanField(default=True)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "jitsi_room"

    def get_join_url(self):
        domain = resolve_jitsi_domain(self.domain)
        if not domain:
            return ""

        return f"https://{domain}/{self.room_hash}"
