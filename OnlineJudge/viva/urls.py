from django.urls import re_path
from . import views

urlpatterns = [
    # Subject management
    re_path(r'^viva/subjects/?$', views.VivaSubjectAPI.as_view()),
    re_path(r'^viva/subject/?$', views.VivaSubjectAPI.as_view()),

    # Document management
    re_path(r'^viva/documents/?$', views.VivaDocumentAPI.as_view()),
    re_path(r'^viva/document/?$', views.VivaDocumentAPI.as_view()),

    # Voice profile / mentors
    re_path(r'^viva/voice_profile/?$', views.VivaVoiceProfileAPI.as_view()),

    # Session management
    re_path(r'^viva/sessions/?$', views.VivaSessionAPI.as_view()),
    re_path(r'^viva/session/?$', views.VivaSessionAPI.as_view()),
    re_path(r'^viva/session/status/?$', views.VivaSessionStatusAPI.as_view()),

    # Participant & taking viva
    re_path(r'^viva/participants/?$', views.VivaParticipantAPI.as_view()),
    re_path(r'^viva/participant/?$', views.VivaParticipantAPI.as_view()),
    re_path(r'^viva/question/?$', views.VivaQuestionAPI.as_view()),
    re_path(r'^viva/answer/?$', views.VivaAnswerAPI.as_view()),

    # Voice samples
    re_path(r'^viva/voice_samples/?$', views.VivaVoiceSampleAPI.as_view()),

    # Document index building
    re_path(r'^viva/build_index/?$', views.VivaBuildIndexAPI.as_view()),

    # Results & analytics
    re_path(r'^viva/result/?$', views.VivaResultAPI.as_view()),
    re_path(r'^viva/dashboard/?$', views.VivaDashboardAPI.as_view()),
    re_path(r'^viva/leaderboard/?$', views.VivaLeaderboardAPI.as_view()),

    # Camera feed (phone → laptop relay)
    re_path(r'^viva/camera/?$', views.CameraFeedAPI.as_view()),
]
