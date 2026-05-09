from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, AnonymousUser
from django.conf import settings
from django.db import models
from utils.models import JSONField
from .models_activity import AdminActivityLog
from .models_report import StudentActivity, HealthAlert
import uuid


# Monkeypatch AnonymousUser to support custom role checks used in views/decorators
def is_admin_role(self):
    return False


def is_admin(self):
    return False


def is_super_admin(self):
    return False


def is_contest_admin(self, contest):
    return False


def can_mgmt_all_problem(self):
    return False


AnonymousUser.is_admin_role = is_admin_role
AnonymousUser.is_super_admin = is_super_admin
AnonymousUser.is_contest_admin = is_contest_admin
AnonymousUser.can_mgmt_all_problem = can_mgmt_all_problem


class AdminType(object):
    REGULAR_USER = "Regular User"
    ADMIN = "Admin"
    SUPER_ADMIN = "Super Admin"


class ProblemPermission(object):
    NONE = "None"
    OWN = "Own"
    ALL = "All"


class UserManager(BaseUserManager):
    use_in_migrations = True

    def get_by_natural_key(self, username):
        return self.get(**{f"{self.model.USERNAME_FIELD}__iexact": username})

    def create_user(self, username, password=None, **extra_fields):
        if not username:
            raise ValueError("The Username field must be set")
        user = self.model(username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, username, password=None, **extra_fields):
        extra_fields.setdefault("admin_type", AdminType.SUPER_ADMIN)
        return self.create_user(username, password, **extra_fields)


class User(AbstractBaseUser):
    username = models.CharField(max_length=150, unique=True)
    email = models.TextField(null=True)
    create_time = models.DateTimeField(auto_now_add=True, null=True)
    # One of UserType
    admin_type = models.TextField(default=AdminType.REGULAR_USER)
    problem_permission = models.TextField(default=ProblemPermission.NONE)
    reset_password_token = models.TextField(null=True)
    reset_password_token_expire_time = models.DateTimeField(null=True)
    # SSO auth token
    auth_token = models.TextField(null=True)
    two_factor_auth = models.BooleanField(default=False)
    tfa_token = models.TextField(null=True)
    # Email verification for authentication
    email_verified = models.BooleanField(default=False)
    email_verify_token = models.TextField(null=True)
    email_verify_token_expire_time = models.DateTimeField(null=True)
    session_keys = JSONField(default=list)
    # open api key
    open_api = models.BooleanField(default=False)
    open_api_appkey = models.TextField(null=True)
    is_disabled = models.BooleanField(default=False)
    supabase_id = models.TextField(null=True)

    USERNAME_FIELD = "username"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def is_admin(self):
        return self.admin_type == AdminType.ADMIN

    def is_super_admin(self):
        return self.admin_type == AdminType.SUPER_ADMIN

    def is_org_admin(self, organization):
        if self.is_super_admin():
            return True
        return self.managed_organizations.filter(organization=organization).exists()

    def is_batch_admin(self, batch):
        if self.is_super_admin():
            return True
        if self.is_org_admin(batch.organization):
            return True
        return self.managed_batches.filter(batch=batch).exists()

    def is_batch_admin_by_id(self, batch_id):
        if self.is_super_admin():
            return True
        try:
            batch = Batch.objects.get(id=batch_id)
            return self.is_batch_admin(batch)
        except Batch.DoesNotExist:
            return False

    def get_managed_organizations(self):
        if self.is_super_admin():
            return Organization.objects.all()
        return Organization.objects.filter(admins__user=self)

    def get_managed_batches(self):
        if self.is_super_admin():
            return Batch.objects.all()
        return Batch.objects.filter(models.Q(admins__user=self) | models.Q(organization__admins__user=self)).distinct()

    def is_admin_role(self):
        return self.admin_type in [AdminType.ADMIN, AdminType.SUPER_ADMIN]

    @property
    def is_staff(self):
        return self.is_admin_role()

    @property
    def is_superuser(self):
        return self.is_super_admin()

    def can_mgmt_all_problem(self):
        return self.problem_permission == ProblemPermission.ALL

    def is_contest_admin(self, contest):
        if not self.is_authenticated:
            return False
        if self.is_super_admin() or contest.created_by == self:
            return True
        # If the contest is targeted at specific batches, check if user is admin of any of them
        if contest.target_batches.exists():
            for batch in contest.target_batches.all():
                if self.is_batch_admin(batch):
                    return True
        return False

    def has_perm(self, perm, obj=None):
        return self.is_super_admin()

    def has_module_perms(self, app_label):
        return self.is_super_admin()

    class Meta:
        db_table = "user"


class Organization(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    logo = models.TextField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    create_time = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="organizations_created")

    def __str__(self):
        return self.name

    class Meta:
        db_table = "organization"


class Batch(models.Model):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="batches")
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, default=uuid.uuid4)
    description = models.TextField(null=True, blank=True)
    create_time = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="batches_created")

    def __str__(self):
        return f"{self.organization.name} - {self.name}"

    class Meta:
        db_table = "batch"
        unique_together = (("organization", "name"),)


class ScopedAdminRole(object):
    MANAGER = "Manager"
    MENTOR = "Mentor"


class OrganizationAdmin(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="managed_organizations")
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="admins")
    role = models.CharField(max_length=64, default=ScopedAdminRole.MANAGER)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "organization_admin"
        unique_together = (("user", "organization"),)


class BatchAdmin(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="managed_batches")
    batch = models.ForeignKey(Batch, on_delete=models.CASCADE, related_name="admins")
    role = models.CharField(max_length=64, default=ScopedAdminRole.MANAGER)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "batch_admin"
        unique_together = (("user", "batch"),)


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    # acm_problems_status examples:
    # {
    #     "problems": {
    #         "1": {
    #             "status": JudgeStatus.ACCEPTED,
    #             "_id": "1000"
    #         }
    #     },
    #     "contest_problems": {
    #         "1": {
    #             "status": JudgeStatus.ACCEPTED,
    #             "_id": "1000"
    #         }
    #     }
    # }
    acm_problems_status = JSONField(default=dict)
    # like acm_problems_status, merely add "score" field
    oi_problems_status = JSONField(default=dict)

    organization = models.ForeignKey(Organization, on_delete=models.SET_NULL, null=True, blank=True, related_name="students")
    batches = models.ManyToManyField(Batch, blank=True, related_name="students")

    real_name = models.TextField(null=True)
    avatar = models.TextField(default=f"{settings.AVATAR_URI_PREFIX}/default.png")
    blog = models.URLField(null=True)
    mood = models.TextField(null=True)
    github = models.TextField(null=True)
    school = models.TextField(null=True)
    major = models.TextField(null=True)
    language = models.TextField(null=True)
    # for ACM
    accepted_number = models.IntegerField(default=0, db_index=True)
    # for OI
    total_score = models.BigIntegerField(default=0, db_index=True)
    xp = models.BigIntegerField(default=0)
    submission_number = models.IntegerField(default=0)
    
    # Report Card tracking fields
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    
    # Rank Delta tracking
    previous_rank = models.IntegerField(default=0)
    rank_updated_at = models.DateTimeField(null=True, blank=True)

    def add_accepted_problem_number(self):
        self.accepted_number = models.F("accepted_number") + 1
        self.save()

    def add_submission_number(self):
        self.submission_number = models.F("submission_number") + 1
        self.save()

    # 计算总分时， 应先减掉上次该题所得分数， 然后再加上本次所得分数
    def add_score(self, this_time_score, last_time_score=None):
        last_time_score = last_time_score or 0
        self.total_score = models.F("total_score") - last_time_score + this_time_score
        self.save()

    class Meta:
        db_table = "user_profile"


class NoidGlobalConfig(models.Model):
    creation_rate_per_hour = models.FloatField(default=0.0)
    submission_rate_per_hour = models.FloatField(default=0.0)
    is_active = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "noid_global_config"


class NoidUserOverride(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    creation_rate_multiplier = models.FloatField(default=1.0)
    submission_rate_multiplier = models.FloatField(default=1.0)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "noid_user_override"
