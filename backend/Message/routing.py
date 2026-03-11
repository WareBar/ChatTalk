from django.urls import re_path
from Message.consumers import MessageConsumer

websocket_urlpatterns = [
    re_path(r"^ws/conversations/(?P<reference_code>[\w\-]+)/?$", MessageConsumer.as_asgi()),
]




