from django.urls import re_path

from ..views.admin import SubmissionRejudgeAPI, SubmissionRequeuePendingAPI

urlpatterns = [
    re_path(r"^submission/rejudge?$", SubmissionRejudgeAPI.as_view(), name="submission_rejudge_api"),
    re_path(r"^submission/requeue_pending?$", SubmissionRequeuePendingAPI.as_view(), name="submission_requeue_pending_api"),
]
