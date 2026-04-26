from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
import utils.audit_registry

urlpatterns = [
    path("accounts/", include("allauth.urls")),
    
    # Specific admin routes first
    re_path(r"^api/admin/", include("account.urls.admin")),
    re_path(r"^api/admin/", include("announcement.urls.admin")),
    re_path(r"^api/admin/", include("conf.urls.admin")),
    re_path(r"^api/admin/", include("problem.urls.admin")),
    re_path(r"^api/admin/", include("contest.urls.admin")),
    re_path(r"^api/admin/", include("submission.urls.admin")),
    re_path(r"^api/admin/", include("utils.urls")),

    # Broad OJ routes second
    re_path(r"^api/", include("account.urls.oj")),
    re_path(r"^api/", include("announcement.urls.oj")),
    re_path(r"^api/", include("conf.urls.oj")),
    re_path(r"^api/", include("problem.urls.oj")),
    re_path(r"^api/", include("contest.urls.oj")),
    re_path(r"^api/", include("submission.urls.oj")),
    re_path(r"^api/", include("discussion.urls")),
    re_path(r"^api/", include("notification.urls")),
    re_path(r"^api/", include("nexus.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
