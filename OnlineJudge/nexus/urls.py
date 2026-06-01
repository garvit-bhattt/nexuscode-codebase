from django.urls import path
from .views import NexusProjectAPI

urlpatterns = [
    path("nexus/projects/", NexusProjectAPI.as_view(), name="nexus_project_api"),
]
