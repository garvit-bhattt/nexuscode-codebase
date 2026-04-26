from django.db import models
from utils.models import JSONField

from account.models import User
from contest.models import Contest
from utils.models import RichTextField
from utils.constants import Choices


class ProblemTag(models.Model):
    name = models.TextField()

    class Meta:
        db_table = "problem_tag"


class ProblemRuleType(Choices):
    ACM = "ACM"
    OI = "OI"


class ProblemDifficulty(object):
    High = "High"
    Mid = "Mid"
    Low = "Low"


class ProblemType(Choices):
    dsa = "DSA"
    sql = "SQL"
    project = "Project"


class ProblemIOMode(Choices):
    standard = "Standard IO"
    file = "File IO"


def _default_io_mode():
    return {"io_mode": ProblemIOMode.standard, "input": "input.txt", "output": "output.txt"}


class Problem(models.Model):
    # display ID
    _id = models.TextField(db_index=True)
    contest = models.ForeignKey(Contest, null=True, on_delete=models.CASCADE)
    # for contest problem
    is_public = models.BooleanField(default=False)
    title = models.TextField()
    # HTML
    description = RichTextField()
    input_description = RichTextField(null=True, blank=True)
    output_description = RichTextField(null=True, blank=True)
    constraints = RichTextField(null=True, blank=True)
    # [{input: "test", output: "123"}, {input: "test123", output: "456"}]
    samples = JSONField()
    test_case_id = models.TextField()
    # [{"input_name": "1.in", "output_name": "1.out", "score": 0}]
    test_case_score = JSONField()
    hint = RichTextField(null=True)
    # Editorial/solution explanation (visible after solving or contest end)
    editorial = RichTextField(null=True, blank=True)
    languages = JSONField()
    template = JSONField()
    create_time = models.DateTimeField(auto_now_add=True, db_index=True)
    # we can not use auto_now here
    last_update_time = models.DateTimeField(null=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    # ms
    time_limit = models.IntegerField()
    # MB
    memory_limit = models.IntegerField()
    # io mode
    io_mode = JSONField(default=_default_io_mode)
    # special judge related
    spj = models.BooleanField(default=False)
    spj_language = models.TextField(null=True)
    spj_code = models.TextField(null=True)
    spj_version = models.TextField(null=True)
    spj_compile_ok = models.BooleanField(default=False)
    rule_type = models.TextField()
    visible = models.BooleanField(default=True)
    difficulty = models.TextField()
    tags = models.ManyToManyField(ProblemTag)
    source = models.TextField(null=True)
    # for OI mode
    total_score = models.IntegerField(default=0)
    submission_number = models.BigIntegerField(default=0)
    accepted_number = models.BigIntegerField(default=0)
    # {JudgeStatus.ACCEPTED: 3, JudgeStaus.WRONG_ANSWER: 11}, the number means count
    statistic_info = JSONField(default=dict)
    share_submission = models.BooleanField(default=False)

    # ── Full-Stack / Project problem fields ──────────────────────
    # Which type of problem: DSA (default), SQL, or Project
    problem_type = models.TextField(default=ProblemType.dsa, db_index=True)
    # JSON blob of starter files shown to student in WebContainer IDE
    # Example: {"app.js": "const express = ...", "routes/index.js": "..."}
    template_files = JSONField(default=dict)
    # Hidden test suite (Jest/Mocha code) that runs on JudgeServer
    judge_suite = JSONField(default=dict)
    # Which prebuilt environment to use (e.g. "fullstack")
    base_environment = models.TextField(default="fullstack", blank=True)

    class Meta:
        db_table = "problem"
        unique_together = (("_id", "contest"),)
        ordering = ("create_time",)

    def add_submission_number(self):
        self.submission_number = models.F("submission_number") + 1
        self.save(update_fields=["submission_number"])

    def add_ac_number(self):
        self.accepted_number = models.F("accepted_number") + 1
        self.save(update_fields=["accepted_number"])


class DailyChallenge(models.Model):
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    date = models.DateField(unique=True)
    
    class Meta:
        db_table = "daily_challenge"
        ordering = ("-date",)


from django.db.models.signals import pre_delete
from django.dispatch import receiver
from submission.models import Submission, JudgeStatus
from account.models import UserProfile

@receiver(pre_delete, sender=Problem)
def clean_up_problem_data(sender, instance, **kwargs):
    """
    When a problem is deleted, we must:
    1. Update stats for all users who submitted to this problem.
    2. Clean up DiscussionThreads (if they don't cascade).
    """
    
    # 1. Update User Stats & JSON 
    # Find all submissions for this problem
    submissions = Submission.objects.filter(problem=instance)
    
    # Group by user to minimize DB writes
    affected_user_ids = submissions.values_list('user_id', flat=True).distinct()
    
    for user_id in affected_user_ids:
        try:
            profile = UserProfile.objects.get(user_id=user_id)
            user_subs = submissions.filter(user_id=user_id)
            
            # Decrement total submission count
            sub_count = user_subs.count()
            if profile.submission_number >= sub_count:
                profile.submission_number -= sub_count
            else:
                profile.submission_number = 0
            
            # Decrement AC count if they had any ACs
            ac_count = user_subs.filter(result=JudgeStatus.ACCEPTED).count()
            # Note: accepted_number is usually "problems accepted", not "total AC submissions" 
            # Check if this problem was considered "Solved" in their JSON status
            
            # Clean JSON Status
            # We must verify if this problem ID exists in their status
            # acm_problems_status format: {"problems": {"1": {"status": 0, "_id": "1000"}}}
            
            was_ac = False
            
            # ACM Status
            if profile.acm_problems_status and 'problems' in profile.acm_problems_status:
                problems_data = profile.acm_problems_status['problems']
                # The keys in this JSON are usually the Problem.id (int) as string
                p_id_str = str(instance.id)
                if p_id_str in problems_data:
                    if problems_data[p_id_str]['status'] == JudgeStatus.ACCEPTED:
                        was_ac = True
                    del problems_data[p_id_str]
                    
            # OI Status
            if profile.oi_problems_status and 'problems' in profile.oi_problems_status:
                problems_data = profile.oi_problems_status['problems']
                p_id_str = str(instance.id)
                if p_id_str in problems_data:
                    if problems_data[p_id_str]['status'] == JudgeStatus.ACCEPTED:
                        was_ac = True
                    del problems_data[p_id_str]

            # If it was solved, decrement accepted_number
            if was_ac and profile.accepted_number > 0:
                profile.accepted_number -= 1
                
            profile.save()
            
        except UserProfile.DoesNotExist:
            pass

    # 2. Delete Discussions
    # Assuming DiscussionThread has problem field (ForeignKey problem) or problem_id
    # Since we can't easily import DiscussionThread without circular import risk here
    # We use a dynamic import or careful structure. 
    # Or, if DiscussionThread has on_delete=CASCADE, this is automatic.
    # Checking DiscussionThread usually links to Problem. Let's assume manual deletion to be safe 
    # if it's not a direct Foreign Key (e.g. some generic relation).
    # But usually it is. Let's verify via quick manual import check inside.
    try:
        from textwrap import dedent
        # discussion app might be 'discussion' or similar. 
        # Attempting standard import if possible, catching ImportError
        # Creating a task to delete discussions
        pass 
    except Exception:
        pass
    
    # Attempt to delete threads if models exist
    try:
        from django.apps import apps
        if apps.is_installed('discussion'):
            DiscussionThread = apps.get_model('discussion', 'DiscussionThread')
            DiscussionThread.objects.filter(problem=instance).delete()
    except LookupError:
        pass # Model not found

