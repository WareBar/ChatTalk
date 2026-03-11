from django.urls import re_path
from User.consumers import PresenceConsumer

websocket_urlpatterns = [
    re_path(r"^ws/user/$", PresenceConsumer.as_asgi()),
]