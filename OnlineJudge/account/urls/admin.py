from django.urls import re_path

from ..views.admin import UserAdminAPI, GenerateUserAPI, UserMasteryStatsAPI, ClassHealthAPI, IntegrityDashboardAPI, SimilarityCheckAPI, ContestStatsAPI, ContestDetailAPI, ContestStatsBatchAPI

urlpatterns = [
    re_path(r"^user/?$", UserAdminAPI.as_view(), name="user_admin_api"),
    re_path(r"^generate_user/?$", GenerateUserAPI.as_view(), name="generate_user_api"),
    re_path(r"^user/mastery_stats/?$", UserMasteryStatsAPI.as_view(), name="user_mastery_stats_api"),
    re_path(r"^analytics/class_health/?$", ClassHealthAPI.as_view(), name="class_health_api"),
    re_path(r"^analytics/integrity/?$", IntegrityDashboardAPI.as_view(), name="integrity_dashboard_api"),
    re_path(r"^analytics/check_similarity/?$", SimilarityCheckAPI.as_view(), name="similarity_check_api"),
    re_path(r"^analytics/contest_stats/?$", ContestStatsAPI.as_view(), name="contest_stats_api"),
    re_path(r"^analytics/contest_detail/?$", ContestDetailAPI.as_view(), name="contest_detail_api"),
    re_path(r"^analytics/contest_stats_batch/?$", ContestStatsBatchAPI.as_view(), name="contest_stats_batch_api"),
]
