from django.urls import re_path
from .views import DiscussionListCreateAPI

urlpatterns = [
    re_path(r"^discussion/?$", DiscussionListCreateAPI.as_view(), name="discussion_list_create_api"),
]
