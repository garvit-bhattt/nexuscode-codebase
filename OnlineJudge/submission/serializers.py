from .models import Submission
from utils.api import serializers
from options.options import SysOptions


class SubmissionLanguageChoiceField(serializers.CharField):
    def to_internal_value(self, data):
        data = super().to_internal_value(data)
        if data == 'Project':
            return data
        if data not in SysOptions.language_names:
            raise serializers.ValidationError(f'{data} is not a valid language')
        return data


# Language baseline times in milliseconds
# These represent typical interpreter/runtime startup overhead
# Subtracted from total CPU time to estimate actual algorithm execution
LANGUAGE_BASELINES = {
    "C": 2,
    "C++": 3,
    "Python2": 80,
    "Python3": 80,
    "Java": 100,
    "JavaScript": 60,
    "Go": 5,
    "Rust": 3,
    "Ruby": 70,
    "PHP": 30,
    "Swift": 10,
    "Kotlin": 80,
    "TypeScript": 60,
}


def calculate_algorithm_time(language: str, total_time: int) -> int:
    """
    Calculate estimated algorithm execution time by subtracting
    language runtime baseline from total CPU time.
    Returns at least 1ms to avoid showing 0 or negative.
    """
    baseline = LANGUAGE_BASELINES.get(language, 0)
    algorithm_time = max(1, total_time - baseline)
    return algorithm_time


class CreateSubmissionSerializer(serializers.Serializer):
    problem_id = serializers.IntegerField()
    language = SubmissionLanguageChoiceField()
    code = serializers.CharField(max_length=1024 * 1024)
    contest_id = serializers.IntegerField(required=False)
    captcha = serializers.CharField(required=False)
    practice_mode = serializers.BooleanField(required=False, default=False)
    submitted_zip = serializers.CharField(required=False, allow_blank=True, allow_null=True)


class ShareSubmissionSerializer(serializers.Serializer):
    id = serializers.CharField()
    shared = serializers.BooleanField()


class SubmissionModelSerializer(serializers.ModelSerializer):
    algorithm_time = serializers.SerializerMethodField()

    class Meta:
        model = Submission
        fields = "__all__"

    def get_algorithm_time(self, obj):
        """Return estimated algorithm execution time (excluding runtime overhead)."""
        if not obj.statistic_info or "time_cost" not in obj.statistic_info:
            return None
        total_time = obj.statistic_info.get("time_cost", 0)
        return calculate_algorithm_time(obj.language, total_time)


# 不显示submission info的serializer, 用于ACM rule_type
class SubmissionSafeModelSerializer(serializers.ModelSerializer):
    problem = serializers.SlugRelatedField(read_only=True, slug_field="_id")
    algorithm_time = serializers.SerializerMethodField()

    class Meta:
        model = Submission
        exclude = ("info", "contest", "ip")

    def get_algorithm_time(self, obj):
        """Return estimated algorithm execution time (excluding runtime overhead)."""
        if not obj.statistic_info or "time_cost" not in obj.statistic_info:
            return None
        total_time = obj.statistic_info.get("time_cost", 0)
        return calculate_algorithm_time(obj.language, total_time)


class SubmissionListSerializer(serializers.ModelSerializer):
    problem = serializers.SlugRelatedField(read_only=True, slug_field="_id")
    problem_title = serializers.CharField(source="problem.title", read_only=True)
    show_link = serializers.SerializerMethodField()
    algorithm_time = serializers.SerializerMethodField()

    def __init__(self, *args, **kwargs):
        self.user = kwargs.pop("user", None)
        super().__init__(*args, **kwargs)

    class Meta:
        model = Submission
        exclude = ("info", "contest", "code", "ip")

    def get_show_link(self, obj):
        # 没传user或为匿名user
        if self.user is None or not self.user.is_authenticated:
            return False
        return obj.check_user_permission(self.user)

    def get_algorithm_time(self, obj):
        """Return estimated algorithm execution time (excluding runtime overhead)."""
        if not obj.statistic_info or "time_cost" not in obj.statistic_info:
            return None
        total_time = obj.statistic_info.get("time_cost", 0)
        return calculate_algorithm_time(obj.language, total_time)

