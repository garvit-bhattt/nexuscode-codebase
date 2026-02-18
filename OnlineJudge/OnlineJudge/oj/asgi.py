import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.core.asgi import get_asgi_application
import submission.routing
import discussion.routing
import notification.routing

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(
            submission.routing.websocket_urlpatterns +
            discussion.routing.websocket_urlpatterns +
            notification.routing.websocket_urlpatterns
        )
    ),
})
