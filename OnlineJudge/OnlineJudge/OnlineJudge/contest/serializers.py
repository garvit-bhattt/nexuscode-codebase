from utils.api import UsernameSerializer, serializers
from django.db.models import Q
from account.models import AdminType, User
from .models import Contest, ContestAnnouncement, ContestRuleType, ContestUserTimeExtension
from .models import ContestAttempt, ContestAttemptProblemStat
from .models import ACMContestRank, OIContestRank

class CreateContestSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=128)
    description = serializers.CharField()
    start_time = serializers.DateTimeField()
    end_time = serializers.DateTimeField()
    freeze_time = serializers.DateTimeField(required=False, allow_null=True)
    rule_type = serializers.ChoiceField(choices=[ContestRuleType.ACM, ContestRuleType.OI])
    password = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=32)
    visible = serializers.BooleanField()
    real_time_rank = serializers.BooleanField()
    allowed_ip_ranges = serializers.ListField(child=serializers.CharField(max_length=32), allow_empty=True)
    requires_sovereign = serializers.BooleanField(required=False, default=False)


class EditContestSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField(max_length=128)
    description = serializers.CharField()
    start_time = serializers.DateTimeField()
    end_time = serializers.DateTimeField()
    freeze_time = serializers.DateTimeField(required=False, allow_null=True)
    password = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=32)
    visible = serializers.BooleanField()
    real_time_rank = serializers.BooleanField()
    allowed_ip_ranges = serializers.ListField(child=serializers.CharField(max_length=32))
    requires_sovereign = serializers.BooleanField(required=False, default=False)


class ContestAdminSerializer(serializers.ModelSerializer):
    created_by = UsernameSerializer()
    status = serializers.CharField()
    contest_type = serializers.CharField()

    class Meta:
        model = Contest
        fields = "__all__"


class ContestSerializer(ContestAdminSerializer):
    class Meta:
        model = Contest
        exclude = ("password", "visible", "allowed_ip_ranges")


class ContestAnnouncementSerializer(serializers.ModelSerializer):
    created_by = UsernameSerializer()

    class Meta:
        model = ContestAnnouncement
        fields = "__all__"


class CreateContestAnnouncementSerializer(serializers.Serializer):
    contest_id = serializers.IntegerField()
    title = serializers.CharField(max_length=128)
    content = serializers.CharField()
    visible = serializers.BooleanField()


class EditContestAnnouncementSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField(max_length=128, required=False)
    content = serializers.CharField(required=False, allow_blank=True)
    visible = serializers.BooleanField(required=False)


class ContestPasswordVerifySerializer(serializers.Serializer):
    contest_id = serializers.IntegerField()
    password = serializers.CharField(max_length=30, required=True)


class ACMContestRankSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    rank = serializers.SerializerMethodField()

    class Meta:
        model = ACMContestRank
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        self.is_contest_admin = kwargs.pop("is_contest_admin", False)
        super().__init__(*args, **kwargs)

    def get_user(self, obj):
        return UsernameSerializer(obj.user, need_real_name=self.is_contest_admin).data
    
    def get_rank(self, obj):
        """Return the pre-calculated rank from the annotated 'rank' field."""
        return getattr(obj, "rank", None)


class OIContestRankSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    rank = serializers.SerializerMethodField()

    class Meta:
        model = OIContestRank
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        self.is_contest_admin = kwargs.pop("is_contest_admin", False)
        super().__init__(*args, **kwargs)

    def get_user(self, obj):
        return UsernameSerializer(obj.user, need_real_name=self.is_contest_admin).data
    
    def get_rank(self, obj):
        """Return the pre-calculated rank from the annotated 'rank' field."""
        return getattr(obj, "rank", None)


class ACMContesHelperSerializer(serializers.Serializer):
    contest_id = serializers.IntegerField()
    problem_id = serializers.CharField()
    rank_id = serializers.IntegerField()
    checked = serializers.BooleanField()


class ContestAttemptProblemStatSerializer(serializers.ModelSerializer):
    problem_id = serializers.IntegerField(source='problem.id', read_only=True)
    _id = serializers.CharField(source='problem._id', read_only=True)
    problem_title = serializers.CharField(source='problem.title', read_only=True)

    class Meta:
        model = ContestAttemptProblemStat
        fields = ['problem_id', '_id', 'problem_title', 'attempts', 'best_result', 'passed_cases', 'total_cases', 'score']

class ContestAttemptSerializer(serializers.ModelSerializer):
    problem_stats = ContestAttemptProblemStatSerializer(many=True, read_only=True)
    contest_title = serializers.CharField(source='contest.title', read_only=True)
    total_score = serializers.SerializerMethodField()
    ac_number = serializers.SerializerMethodField()

    class Meta:
        model = ContestAttempt
        fields = ['id', 'contest_id', 'contest_title', 'attempt_no', 'started', 'started_at', 'finished_at', 
                  'fullscreen_exit_count', 'violations', 'problem_stats', 'total_score', 'ac_number', 
                  'flagged', 'flagged_reason', 'sovereign_verified']

    def get_total_score(self, obj):
        return sum(stat.score for stat in obj.problem_stats.all())

    def get_ac_number(self, obj):
        return sum(1 for stat in obj.problem_stats.all() if stat.best_result == 0 and stat.attempts > 0)


class ContestTimeExtensionSerializer(serializers.ModelSerializer):
    """Serializer for viewing time extensions."""
    user = UsernameSerializer()
    granted_by = UsernameSerializer()

    class Meta:
        model = ContestUserTimeExtension
        fields = ['id', 'user', 'contest', 'extra_minutes', 'penalty_cleared_minutes', 
                  'reason', 'granted_by', 'granted_at']


class CreateTimeExtensionSerializer(serializers.Serializer):
    """Serializer for granting time extensions."""
    contest_id = serializers.IntegerField()
    user_id = serializers.IntegerField()
    extra_minutes = serializers.IntegerField(required=False, default=0)
    penalty_cleared_minutes = serializers.IntegerField(required=False, default=0)
    reason = serializers.CharField(max_length=500)


class ContestProctorPulseSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()

    class Meta:
        model = ContestAttempt
        fields = ["id", "user", "started_at", "last_heartbeat", "sovereign_verified", 
                  "sovereign_fingerprint", "fullscreen_exit_count", "violations", "is_online"]

    def get_user(self, obj):
        return UsernameSerializer(obj.user, need_real_name=True).data

    def get_is_online(self, obj):
        if not obj.last_heartbeat:
            return False
        from django.utils.timezone import now
        # Consider online if last heartbeat was within 35 seconds (30s interval + 5s buffer)
        return (now() - obj.last_heartbeat).total_seconds() < 35


class ContestProctorPulseSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()

    class Meta:
        model = ContestAttempt
        fields = ["id", "user", "started_at", "last_heartbeat", "sovereign_verified", 
                  "sovereign_fingerprint", "fullscreen_exit_count", "violations", "is_online"]

    def get_user(self, obj):
        return UsernameSerializer(obj.user, need_real_name=True).data

    def get_is_online(self, obj):
        if not obj.last_heartbeat:
            return False
        from django.utils.timezone import now
        # Consider online if last heartbeat was within 35 seconds (30s interval + 5s buffer)
        return (now() - obj.last_heartbeat).total_seconds() < 35

