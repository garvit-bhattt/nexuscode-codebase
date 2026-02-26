from django.urls import path
from .views import (
    NotificationListAPI, NotificationCountAPI,
    NotificationMarkReadAPI, NotificationMarkSeenAPI,
    NotificationDeleteAPI, NotificationPreferenceAPI
)

urlpatterns = [
    path('notification/', NotificationListAPI.as_view(), name='notification_list'),
    path('notification/count/', NotificationCountAPI.as_view(), name='notification_count'),
    path('notification/mark-read/', NotificationMarkReadAPI.as_view(), name='notification_mark_read'),
    path('notification/mark-seen/', NotificationMarkSeenAPI.as_view(), name='notification_mark_seen'),
    path('notification/delete/', NotificationDeleteAPI.as_view(), name='notification_delete'),
    path('notification/preferences/', NotificationPreferenceAPI.as_view(), name='notification_preferences'),
]
