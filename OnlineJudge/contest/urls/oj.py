from django.urls import re_path

from ..views.oj import ContestAnnouncementListAPI
from ..views.oj import ContestPasswordVerifyAPI, ContestAccessAPI
from ..views.oj import ContestListAPI, ContestAPI
from ..views.oj import ContestRankAPI
from ..views.oj import (ContestStartAPI, ContestStopAPI, ContestProctorAPI, 
                        ContestUserOverviewAPI, ContestUserAttemptsListAPI, 
                        ContestProctoringMonitorAPI, ContestLaunchTokenAPI)

urlpatterns = [
    re_path(r"^contests/?$", ContestListAPI.as_view(), name="contest_list_api"),
    re_path(r"^contest/?$", ContestAPI.as_view(), name="contest_api"),
    re_path(r"^contest/password/?$", ContestPasswordVerifyAPI.as_view(), name="contest_password_api"),
    re_path(r"^contest/announcement/?$", ContestAnnouncementListAPI.as_view(), name="contest_announcement_api"),
    re_path(r"^contest/access/?$", ContestAccessAPI.as_view(), name="contest_access_api"),
    re_path(r"^contest_rank/?$", ContestRankAPI.as_view(), name="contest_rank_api"),
    re_path(r"^contest/start/?$", ContestStartAPI.as_view(), name="contest_start_api"),
    re_path(r"^contest/stop/?$", ContestStopAPI.as_view(), name="contest_stop_api"),
    re_path(r"^contest/proctor/?$", ContestProctorAPI.as_view(), name="contest_proctor_api"),
    re_path(r"^contest/user_overview/?$", ContestUserOverviewAPI.as_view(), name="contest_user_overview_api"),
    re_path(r"^contest/user_attempts/?$", ContestUserAttemptsListAPI.as_view(), name="contest_user_attempts_list_api"),
    re_path(r"^contest/proctoring_monitor/?$", ContestProctoringMonitorAPI.as_view(), name="contest_proctoring_monitor_api"),
    re_path(r"^contest/launch_token/?$", ContestLaunchTokenAPI.as_view(), name="contest_launch_token_api"),
]
