from django.urls import re_path

from ..views.oj import ProblemTagAPI, ProblemAPI, ContestProblemAPI, PickOneAPI, ProblemHintAPI, DailyChallengeAPI
from ..views.editorial import ProblemEditorialAPI

urlpatterns = [
    re_path(r"^problem/tags/?$", ProblemTagAPI.as_view(), name="problem_tag_list_api"),
    re_path(r"^problem/?$", ProblemAPI.as_view(), name="problem_api"),
    re_path(r"^problem/editorial/?$", ProblemEditorialAPI.as_view(), name="problem_editorial_api"),
    re_path(r"^pickone/?$", PickOneAPI.as_view(), name="pick_one_api"),
    re_path(r"^contest/problem/?$", ContestProblemAPI.as_view(), name="contest_problem_api"),
    re_path(r"^problem/hint/?$", ProblemHintAPI.as_view(), name="problem_hint_api"),
    re_path(r"^problem/daily_challenge/?$", DailyChallengeAPI.as_view(), name="daily_challenge_api"),
]
