from django.urls import re_path

from ..views.admin import (ContestAnnouncementAPI, ContestAPI, ACMContestHelper, 
                           DownloadContestSubmissions, SendContestResultEmailAPI, 
                           RemoveContestUserAPI, ReallowContestUserAPI, ContestTimeExtensionAPI, ContestBlackBoxAPI, ContestProctorPulseAPI)

urlpatterns = [
    re_path(r"^contest/?$", ContestAPI.as_view(), name="contest_admin_api"),
    re_path(r"^contest/announcement/?$", ContestAnnouncementAPI.as_view(), name="contest_announcement_admin_api"),
    re_path(r"^contest/acm_helper/?$", ACMContestHelper.as_view(), name="acm_contest_helper"),
    re_path(r"^download_submissions/?$", DownloadContestSubmissions.as_view(), name="acm_contest_helper"),
    re_path(r"^contest/send_results/?$", SendContestResultEmailAPI.as_view(), name="contest_send_results_email_api"),
    re_path(r"^contest/remove_user/?$", RemoveContestUserAPI.as_view(), name="contest_remove_user_api"),
    re_path(r"^contest/reallow_user/?$", ReallowContestUserAPI.as_view(), name="contest_reallow_user_api"),
    re_path(r"^contest/time_extension/?$", ContestTimeExtensionAPI.as_view(), name="contest_time_extension_api"),
    re_path(r"^contest/blackbox/?$", ContestBlackBoxAPI.as_view(), name="contest_blackbox_api"),
    re_path(r"^contest/sovereign_pulse/?$", ContestProctorPulseAPI.as_view(), name="contest_sovereign_pulse_api"),
]

