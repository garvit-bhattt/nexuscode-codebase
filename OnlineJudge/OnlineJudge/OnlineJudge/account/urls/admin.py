from django.urls import include, re_path
from ..views.admin import (UserAdminAPI, GenerateUserAPI, UserMasteryStatsAPI, ClassHealthAPI, 
                             IntegrityDashboardAPI, SimilarityCheckAPI, ContestStatsAPI, 
                             ContestDetailAPI, ContestStatsBatchAPI, AuditLogsAPI,
                             NoidConfigAPI, NoidAccountOverrideAPI, NoidListAPI, NoidProblemIdMapAPI,
                             ProctorInfoAPI
)
from ..views.admin_tenancy import OrganizationAdminAPI, BatchAdminAPI, BulkUserCreateAPI, OrgAdminMemberAPI, OrgAdminListAPI, BatchAdminMemberAPI, BatchAdminListAPI, BatchStudentsAPI, BatchContestsAPI
from ..views.report_card import StudentReportCardAPI, StudentSearchAPI, AcknowledgeAlertAPI
from ..views.report_card_pdf import export_report_card_pdf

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
    re_path(r"^analytics/audit_logs/?$", AuditLogsAPI.as_view(), name="audit_logs_api"),
    
    # Student Report Card endpoints
    re_path(r"^report_card/search/?$", StudentSearchAPI.as_view(), name="report_card_search"),
    re_path(r"^report_card/alert/(?P<alert_id>\d+)/acknowledge/?$", AcknowledgeAlertAPI.as_view(), name="acknowledge_alert"),
    re_path(r"^report_card/(?P<username>[\w.@+-]+)/export/?$", export_report_card_pdf, name="report_card_pdf_export"),
    re_path(r"^report_card/(?P<username>[\w.@+-]+)/?$", StudentReportCardAPI.as_view(), name="report_card_api"),
    
    # Noid Management endpoints
    re_path(r"^noid/config/?$", NoidConfigAPI.as_view(), name="noid_config_api"),
    re_path(r"^noid/overrides/?$", NoidAccountOverrideAPI.as_view(), name="noid_account_override_api"),
    re_path(r"^noid/list/?$", NoidListAPI.as_view(), name="noid_list_api"),
    re_path(r"^noid/problem-id-map/?$", NoidProblemIdMapAPI.as_view(), name="noid_problem_id_map_api"),
    re_path(r"^analytics/proctor_logs/?$", ProctorInfoAPI.as_view(), name="proctor_logs_api"),

    # Multi-tenancy / Scoped Administration
    re_path(r"^organizations/admins/list/?$", OrgAdminListAPI.as_view(), name="org_admin_list_api"),
    re_path(r"^organizations/admins/?$", OrgAdminMemberAPI.as_view(), name="org_admin_member_api"),
    re_path(r"^organizations/?$", OrganizationAdminAPI.as_view(), name="organization_admin_api"),
    
    re_path(r"^batches/students/?$", BatchStudentsAPI.as_view(), name="batch_students_api"),
    re_path(r"^batches/contests/?$", BatchContestsAPI.as_view(), name="batch_contests_api"),
    re_path(r"^batches/admins/list/?$", BatchAdminListAPI.as_view(), name="batch_admin_list_api"),
    re_path(r"^batches/admins/?$", BatchAdminMemberAPI.as_view(), name="batch_admin_member_api"),
    re_path(r"^batches/?$", BatchAdminAPI.as_view(), name="batch_admin_api"),
    
    re_path(r"^bulk_user_create/?$", BulkUserCreateAPI.as_view(), name="bulk_user_create_api"),
]
