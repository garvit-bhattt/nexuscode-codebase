from account.decorators import admin_role_required
from judge.tasks import judge_task
# from judge.dispatcher import JudgeDispatcher
from utils.api import APIView, CSRFExemptAPIView
from ..models import Submission, JudgeStatus
from django.utils import timezone
from datetime import timedelta


class SubmissionRejudgeAPI(CSRFExemptAPIView):
    @admin_role_required
    def get(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("Parameter error, id is required")
        try:
            submission = Submission.objects.select_related("problem").get(id=id)
        except Submission.DoesNotExist:
            return self.error("Submission does not exists")
        submission.statistic_info = {}
        submission.save()

        judge_task.send(submission.id, submission.problem.id)
        return self.success()


class SubmissionRequeuePendingAPI(CSRFExemptAPIView):
    @admin_role_required
    def post(self, request):
        limit = request.data.get("limit", 2000)
        min_age_minutes = request.data.get("min_age_minutes", 2)

        try:
            limit = int(limit)
            min_age_minutes = int(min_age_minutes)
        except (TypeError, ValueError):
            return self.error("limit and min_age_minutes must be integers")

        if limit <= 0:
            return self.error("limit must be greater than 0")
        if limit > 10000:
            limit = 10000
        if min_age_minutes < 0:
            min_age_minutes = 0

        cutoff = timezone.now() - timedelta(minutes=min_age_minutes)
        rows = list(
            Submission.objects
            .filter(result=JudgeStatus.PENDING, create_time__lte=cutoff)
            .order_by("create_time")
            .values_list("id", "problem_id")[:limit]
        )

        for submission_id, problem_id in rows:
            judge_task.send(submission_id, problem_id)

        return self.success({
            "queued": len(rows),
            "limit": limit,
            "min_age_minutes": min_age_minutes
        })
