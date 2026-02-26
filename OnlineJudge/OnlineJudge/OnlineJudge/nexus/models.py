from django.db import models
from account.models import User
from problem.models import Problem
from utils.models import JSONField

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
