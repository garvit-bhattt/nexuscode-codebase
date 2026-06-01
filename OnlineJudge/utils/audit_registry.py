from auditlog.registry import auditlog
from problem.models import Problem
from contest.models import Contest
from account.models import User
from announcement.models import Announcement
from submission.models import Submission
from conf.models import JudgeServer

# Register models to be tracked by auditlog
# All changes to these models will be automatically logged
auditlog.register(Problem)
auditlog.register(Contest)
auditlog.register(User)
auditlog.register(Announcement)
# auditlog.register(JudgeServer)
# Note: Submission is high-volume, we track it selectively
