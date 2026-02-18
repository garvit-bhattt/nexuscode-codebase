from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/discussion/(?P<discussion_id>\w+)/$', consumers.DiscussionConsumer.as_asgi()),
    re_path(r'ws/discussion-list/$', consumers.DiscussionListConsumer.as_asgi()),
]
