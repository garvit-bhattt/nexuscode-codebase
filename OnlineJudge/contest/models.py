from utils.constants import ContestRuleType  # noqa
from django.db import models
from django.utils.timezone import now
from utils.models import JSONField

from utils.constants import ContestStatus, ContestType, ContestPlatformType
from account.models import User
from utils.models import RichTextField


class ContestAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    # Use explicit app label for lazy relation to avoid resolution issues during migrations
    contest = models.ForeignKey('contest.Contest', on_delete=models.CASCADE)
    attempt_no = models.IntegerField(default=1)
    started = models.BooleanField(default=False)
    started_at = models.DateTimeField(null=True, db_index=True)
    finished_at = models.DateTimeField(null=True)
    fullscreen_exit_count = models.IntegerField(default=0)
    violations = JSONField(default=list)
    # Anti-cheat flagging
    flagged = models.BooleanField(default=False)
    flagged_reason = models.TextField(null=True, blank=True)
    # Track how many times user was re-allowed
    reallow_count = models.IntegerField(default=0)
    last_heartbeat = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'contest_attempt'
        unique_together = (('user', 'contest', 'attempt_no'),)
        ordering = ('-started_at',)


class ContestAttemptProblemStat(models.Model):
    attempt = models.ForeignKey(ContestAttempt, on_delete=models.CASCADE, related_name='problem_stats')
    problem = models.ForeignKey('problem.Problem', on_delete=models.CASCADE)
    attempts = models.IntegerField(default=0)
    best_result = models.IntegerField(default=-10)
    passed_cases = models.IntegerField(default=0)
    total_cases = models.IntegerField(default=0)
    score = models.IntegerField(default=0)

    class Meta:
        db_table = 'contest_attempt_problem_stat'
        unique_together = (('attempt', 'problem'),)


class Contest(models.Model):
    title = models.TextField()
    description = RichTextField()
    # show real time rank or cached rank
    real_time_rank = models.BooleanField()
    password = models.TextField(null=True)
    # enum of ContestRuleType
    rule_type = models.TextField()
    start_time = models.DateTimeField(db_index=True)
    end_time = models.DateTimeField()
    # freeze scoreboard at this time (ICPC-style), null means no freeze
    freeze_time = models.DateTimeField(null=True, blank=True)
    create_time = models.DateTimeField(auto_now_add=True)
    last_update_time = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    # 是否可见 false的话相当于删除
    visible = models.BooleanField(default=True)
    allowed_ip_ranges = JSONField(default=list)
    # Platform type: "Web" for browser-based, "Desktop Only" for Tauri app contests
    platform_type = models.TextField(default="Web")
    # Timestamp when bulk result emails were last sent (to avoid duplicates)
    results_emailed_at = models.DateTimeField(null=True, blank=True)

    # Multi-tenancy: Target specific batches for private contests
    target_batches = models.ManyToManyField("oj_account.Batch", blank=True, related_name="contests")

    @property
    def status(self):
        if self.start_time > now():
            # 没有开始 返回1
            return ContestStatus.CONTEST_NOT_START
        elif self.end_time < now():
            # 已经结束 返回-1
            return ContestStatus.CONTEST_ENDED
        else:
            # 正在进行 返回0
            return ContestStatus.CONTEST_UNDERWAY

    @property
    def is_frozen(self):
        """Check if scoreboard is currently frozen"""
        if not self.freeze_time:
            return False
        current = now()
        return self.freeze_time <= current < self.end_time

    @property
    def contest_type(self):
        if self.password:
            return ContestType.PASSWORD_PROTECTED_CONTEST
        return ContestType.PUBLIC_CONTEST

    # 是否有权查看problem 的一些统计信息 诸如submission_number, accepted_number 等
    def problem_details_permission(self, user):
        return self.rule_type == ContestRuleType.ACM or \
               self.status == ContestStatus.CONTEST_ENDED or \
               user.is_authenticated and user.is_contest_admin(self) or \
               self.real_time_rank

    class Meta:
        db_table = "contest"
        ordering = ("-start_time",)


class AbstractContestRank(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    contest = models.ForeignKey(Contest, on_delete=models.CASCADE)
    submission_number = models.IntegerField(default=0)

    class Meta:
        abstract = True


class ACMContestRank(AbstractContestRank):
    accepted_number = models.IntegerField(default=0)
    # total_time is only for ACM contest, total_time =  ac time + none-ac times * 20 * 60
    total_time = models.IntegerField(default=0)
    # {"23": {"is_ac": True, "ac_time": 8999, "error_number": 2, "is_first_ac": True}}
    # key is problem id
    submission_info = JSONField(default=dict)

    class Meta:
        db_table = "acm_contest_rank"
        unique_together = (("user", "contest"),)


class OIContestRank(AbstractContestRank):
    total_score = models.IntegerField(default=0)
    # {"23": 333}
    # key is problem id, value is current score
    submission_info = JSONField(default=dict)

    class Meta:
        db_table = "oi_contest_rank"
        unique_together = (("user", "contest"),)


class ContestAnnouncement(models.Model):
    contest = models.ForeignKey(Contest, on_delete=models.CASCADE)
    title = models.TextField()
    content = RichTextField()
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    visible = models.BooleanField(default=True)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "contest_announcement"
        ordering = ("-create_time",)


class ContestUserTimeExtension(models.Model):
    """
    Track extra time or penalty adjustments granted to individual users during a contest.
    Used when a user has technical issues, accidental submissions, or other problems.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    contest = models.ForeignKey(Contest, on_delete=models.CASCADE)
    # Extra time in minutes (added to their personal end time)
    extra_minutes = models.IntegerField(default=0)
    # Penalty minutes to clear (for ACM-style: removes X minutes of penalty)
    penalty_cleared_minutes = models.IntegerField(default=0)
    # Reason for the extension (for audit trail)
    reason = models.TextField()
    # Admin who granted this extension
    granted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='time_extensions_granted')
    granted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "contest_user_time_extension"
        unique_together = (("user", "contest"),)
        ordering = ("-granted_at",)

    def __str__(self):
        return f"{self.user.username} - {self.contest.title}: +{self.extra_minutes}min"


class ContestRegistration(models.Model):
    contest = models.ForeignKey(Contest, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "contest_registration"
        unique_together = (("contest", "email"),)


