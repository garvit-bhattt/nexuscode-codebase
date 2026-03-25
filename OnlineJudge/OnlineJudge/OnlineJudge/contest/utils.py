from django.utils.timezone import now
from datetime import timedelta
from .models import ContestAttempt

def check_sovereign_status(user, contest):
    """
    Checks if a user has a valid Nexus-Sovereign session for a contest.
    Returns (is_valid, error_message).
    """
    if not contest.requires_sovereign:
        return True, None
        
    attempt = ContestAttempt.objects.filter(
        user=user, 
        contest=contest, 
        finished_at__isnull=True
    ).order_by('-attempt_no').first()
    
    if not attempt:
        return False, "High-Security environment not initialized. Please launch the Sovereign app."
        
    if not attempt.sovereign_verified:
        return False, "Sovereign verification missing. Please complete the handshake."
        
    if not attempt.last_heartbeat:
        return False, "Initial pulse not detected. Please wait for the Sovereign client to sync."
        
    # Heartbeat threshold: 60 seconds (Sentinel pulses every 30s)
    if (now() - attempt.last_heartbeat) > timedelta(seconds=60):
        return False, "Sovereign connection lost. Please ensure the Sovereign app is running."
        
    return True, None
