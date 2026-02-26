from django.urls import re_path
from .views import (
    DiscussionListCreateAPI, DiscussionThreadListAPI, DiscussionThreadCreateAPI,
    DiscussionThreadDetailAPI, DiscussionReplyCreateAPI, DiscussionReplyDetailAPI,
    DiscussionVoteAPI, UserBookmarkAPI, UserSubscriptionAPI,
    DiscussionNotificationListAPI, UserReputationAPI, DiscussionTagListAPI
)

urlpatterns = [
    # Legacy endpoint - deprecated
    re_path(r"^discussion/?$", DiscussionListCreateAPI.as_view(), name="discussion_list_create_api"),
    
    # New thread endpoints
    re_path(r"^discussion/threads/?$", DiscussionThreadListAPI.as_view(), name="discussion_thread_list"),
    re_path(r"^discussion/threads/create/?$", DiscussionThreadCreateAPI.as_view(), name="discussion_thread_create"),
    re_path(r"^discussion/threads/(?P<thread_id>\d+)/?$", DiscussionThreadDetailAPI.as_view(), name="discussion_thread_detail"),
    
    # Reply endpoints
    re_path(r"^discussion/threads/(?P<thread_id>\d+)/replies/?$", DiscussionReplyCreateAPI.as_view(), name="discussion_reply_create"),
    re_path(r"^discussion/replies/(?P<reply_id>\d+)/?$", DiscussionReplyDetailAPI.as_view(), name="discussion_reply_detail"),
    
    # Voting
    re_path(r"^discussion/vote/?$", DiscussionVoteAPI.as_view(), name="discussion_vote"),
    
    # User actions
    re_path(r"^discussion/threads/(?P<thread_id>\d+)/bookmark/?$", UserBookmarkAPI.as_view(), name="discussion_bookmark"),
    re_path(r"^discussion/threads/(?P<thread_id>\d+)/subscribe/?$", UserSubscriptionAPI.as_view(), name="discussion_subscribe"),
    
    # Notifications
    re_path(r"^discussion/notifications/?$", DiscussionNotificationListAPI.as_view(), name="discussion_notifications"),
    
    # User reputation
    re_path(r"^discussion/users/(?P<user_id>\d+)/reputation/?$", UserReputationAPI.as_view(), name="user_reputation"),
    
    # Tags
    re_path(r"^discussion/tags/?$", DiscussionTagListAPI.as_view(), name="discussion_tags"),
]
