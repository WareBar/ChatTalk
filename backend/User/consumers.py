from channels.generic.websocket import AsyncWebsocketConsumer
from django.utils import timezone
from channels.db import database_sync_to_async
import json
from rest_framework_simplejwt.authentication import JWTAuthentication
from urllib.parse import parse_qs

class PresenceConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.user = await self.get_user_from_token()

        print("USER:", self.user)

        if not self.user or not self.user.is_authenticated:
            await self.close()
            return

        self.group_name = "presence_global"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()

        connections = await self.increment_connection()

        if connections == 1:
            await self.set_user_online()
            await self.broadcast_presence(True)


    async def disconnect(self, close_code):
        if not self.user.is_authenticated:
            return

        await self.channel_layer.group_discard(
            self.group_name,
            self.channel_name
        )

        connections = await self.decrement_connection()

        # If no more active connections → mark offline
        if connections == 0:
            await self.set_user_offline()
            await self.broadcast_presence(False)

    # ================================
    # Broadcast
    # ================================

    async def broadcast_presence(self, is_online):
        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "presence.broadcast",
                "user_id": self.user.id,
                "is_online": is_online,
                "last_seen": timezone.now().isoformat(),
            }
        )

    async def presence_broadcast(self, event):
        await self.send(text_data=json.dumps({
            "type": "presence",
            "user_id": event["user_id"],
            "is_online": event["is_online"],
            "last_seen": event["last_seen"],
        }))

    # ================================
    # DB Helpers
    # ================================

    @database_sync_to_async
    def increment_connection(self):
        self.user.active_connections = (self.user.active_connections or 0) + 1
        self.user.save(update_fields=["active_connections"])
        return self.user.active_connections

    @database_sync_to_async
    def decrement_connection(self):
        self.user.active_connections = max(
            (self.user.active_connections or 1) - 1, 0
        )
        self.user.save(update_fields=["active_connections"])
        return self.user.active_connections

    @database_sync_to_async
    def set_user_online(self):
        self.user.is_online = True
        self.user.last_seen = timezone.now()
        self.user.save(update_fields=["is_online", "last_seen"])

    @database_sync_to_async
    def set_user_offline(self):
        self.user.is_online = False
        self.user.last_seen = timezone.now()
        self.user.save(update_fields=["is_online", "last_seen"])

    @database_sync_to_async
    def get_user_from_token(self):
        query_string = self.scope.get("query_string", b"").decode()
        qs = parse_qs(query_string)

        token_list = qs.get("token")
        if not token_list:
            return None

        token = token_list[0]

        try:
            jwt_auth = JWTAuthentication()
            validated_token = jwt_auth.get_validated_token(token)
            user = jwt_auth.get_user(validated_token)
            return user
        except Exception:
            return None
