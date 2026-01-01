from django.urls import re_path

from ..views.oj import SubmissionAPI, SubmissionListAPI, ContestSubmissionListAPI, SubmissionExistsAPI, CodeRunAPI, SubmissionAnalysisAPI

urlpatterns = [
    re_path(r"^submission/?$", SubmissionAPI.as_view(), name="submission_api"),
    re_path(r"^submissions/?$", SubmissionListAPI.as_view(), name="submission_list_api"),
    re_path(r"^submission_exists/?$", SubmissionExistsAPI.as_view(), name="submission_exists"),
    re_path(r"^contest_submissions/?$", ContestSubmissionListAPI.as_view(), name="contest_submission_list_api"),
    re_path(r"^code_run/?$", CodeRunAPI.as_view(), name="code_run_api"),
    re_path(r"^submission_analysis/?$", SubmissionAnalysisAPI.as_view(), name="submission_analysis_api"),
]
