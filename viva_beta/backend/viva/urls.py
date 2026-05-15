from django.urls import re_path
from . import views

urlpatterns = [
    # Subject management
    re_path(r'^api/viva/subjects/?$', views.VivaSubjectAPI.as_view()),
    re_path(r'^api/viva/subject/?$', views.VivaSubjectAPI.as_view()),

    # Document management
    re_path(r'^api/viva/documents/?$', views.VivaDocumentAPI.as_view()),
    re_path(r'^api/viva/document/?$', views.VivaDocumentAPI.as_view()),

    # Voice profile
    re_path(r'^api/viva/voice_profile/?$', views.VivaVoiceProfileAPI.as_view()),

    # Session management
    re_path(r'^api/viva/sessions/?$', views.VivaSessionAPI.as_view()),
    re_path(r'^api/viva/session/?$', views.VivaSessionAPI.as_view()),
    re_path(r'^api/viva/session/status/?$', views.VivaSessionStatusAPI.as_view()),

    # Participant & taking viva
    re_path(r'^api/viva/participants/?$', views.VivaParticipantAPI.as_view()),
    re_path(r'^api/viva/participant/?$', views.VivaParticipantAPI.as_view()),
    re_path(r'^api/viva/question/?$', views.VivaQuestionAPI.as_view()),
    re_path(r'^api/viva/answer/?$', views.VivaAnswerAPI.as_view()),

    # Voice samples
    re_path(r'^api/viva/voice_samples/?$', views.VivaVoiceSampleAPI.as_view()),

    # Document index building
    re_path(r'^api/viva/build_index/?$', views.VivaBuildIndexAPI.as_view()),

    # Results & analytics
    re_path(r'^api/viva/result/?$', views.VivaResultAPI.as_view()),
    re_path(r'^api/viva/dashboard/?$', views.VivaDashboardAPI.as_view()),
    re_path(r'^api/viva/leaderboard/?$', views.VivaLeaderboardAPI.as_view()),
]
