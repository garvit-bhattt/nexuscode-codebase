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
        
    # 1. Grace Period: Allow 60 seconds after contest start before enforcing anything
    # This breaks the circular dependency where a student needs to enter the lobby to get a token
    if attempt.started and attempt.started_at:
        if (now() - attempt.started_at).total_seconds() < 60:
            return True, "Grace period active"

    # 2. Handshake Check: User must have completed a Sovereign handshake for this attempt
    if not attempt.sovereign_verified:
        return False, "Sovereign verification missing. Please complete the handshake."
        
    # 3. Heartbeat Check: Pulse is required every 60 seconds
    if attempt.started:
        if not attempt.last_heartbeat:
            return False, "Initial pulse not detected. Please wait for the Sovereign client to sync."
            
        # Heartbeat threshold: 60 seconds (Sentinel pulses every 30s)
        if (now() - attempt.last_heartbeat) > timedelta(seconds=60):
            return False, "Sovereign connection lost. Please ensure the Sovereign app is running."
            
    return True, None

# Recovery Phase 91 COMPLETE
