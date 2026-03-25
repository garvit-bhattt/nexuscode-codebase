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
        
    # Heartbeat is only required AFTER the attempt has officially started
    # to allow the student to enter the contest and trigger the first pulse.
    if attempt.started:
        if not attempt.last_heartbeat:
            # Grace period: allow 60s for the first heartbeat to arrive after starting
            if attempt.started_at and (now() - attempt.started_at) > timedelta(seconds=60):
                return False, "Initial pulse not detected. Please wait for the Sovereign client to sync."
            return True, None
            
        # Heartbeat threshold: 60 seconds (Sentinel pulses every 30s)
        if (now() - attempt.last_heartbeat) > timedelta(seconds=60):
            return False, "Sovereign connection lost. Please ensure the Sovereign app is running."
            
    return True, None
