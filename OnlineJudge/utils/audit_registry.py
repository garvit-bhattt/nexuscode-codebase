from auditlog.registry import auditlog
from problem.models import Problem
from contest.models import Contest
from account.models import User

# Register models to be tracked by auditlog
auditlog.register(Problem)
auditlog.register(Contest)
auditlog.register(User)
