from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.core.cache import cache
from .models import Problem

@receiver([post_save, post_delete], sender=Problem)
def invalidate_problem_cache(sender, instance, **kwargs):
    # Invalidate individual problem cache
    cache.delete(f"problem_detail_{instance._id}")
    
    # Invalidate list caches (broad invalidation)
    # We use a pattern-based or versioned approach normally, but here we'll clear keys 
    # that match the problem_list prefix if using a custom redis client that supports it.
    # For now, we'll just wait for the 60s TTL or use a simpler approach.
    print(f"Invalidated cache for problem: {instance._id}")
