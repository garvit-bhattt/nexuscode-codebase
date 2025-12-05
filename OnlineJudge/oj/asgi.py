import os
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application
import submission.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": URLRouter(
        submission.routing.websocket_urlpatterns
    ),
})
