import time
from utils.cache import cache

class CircuitBreaker:
    """
    A simple Redis-backed Circuit Breaker to prevent cascading failures.
    """
    def __init__(self, name, failure_threshold=25, recovery_timeout=30):
        self.name = f"circuit_breaker:{name}"
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout

    def is_open(self):
        """Returns True if the circuit is 'Open' (tripped), meaning we should fail fast."""
        if cache.get(f"{self.name}:tripped"):
            return True
        return False

    def report_success(self):
        """Resets the failure counter on success."""
        cache.delete(f"{self.name}:failures")
        cache.delete(f"{self.name}:tripped")

    def report_failure(self):
        """Increments the failure counter and trips the circuit if threshold is reached."""
        try:
            failures = cache.incr(f"{self.name}:failures")
        except (ValueError, Exception):
            # If the key doesn't exist, initialize it
            cache.set(f"{self.name}:failures", 1)
            failures = 1

        if failures >= self.failure_threshold:
            cache.set(f"{self.name}:tripped", True, self.recovery_timeout)
            return True
        return False

    def get_status(self):
        if self.is_open():
            return "OPEN (TRIPPED)"
        return "CLOSED (HEALTHY)"
