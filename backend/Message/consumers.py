

from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.utils import timezone


# FLOW
"""
connects to websocket
listen to the connection
frontend sends a message with type "message.send"
consumer handles the message
checks the type
checks the content
save the message to the database for persistence
create payload dictionary containing message from the frontend
broadcast it to all channels connected to that group
"""
class MessageConsumer(AsyncJsonWebsocketConsumer):
    """
    WebSocket consumer for a conversation.
    Protocol (client <-> server):
    - Client sends: {"type": "message.send", "content": "Hello"}
    - Server broadcasts message objects: {"type": "message", "id":..., "sender": {...}, "content": "...", "sent_at": "..."}
    """

    async def connect(self):
        # connects to a conversation using reference code from the request
        # scope is treated the same as request in views functions
        from django.apps import apps
        # Message = apps.get_model('Message', 'Message')
        # Conversation = apps.get_model('message', 'Conversation')
        self.reference_code = self.scope['url_route']['kwargs']['reference_code']
        self.group_name = f'conversations_{self.reference_code}'

        # Authenticate user on connect
        user = await self.get_user_from_scope()
        if user is None or not user.is_active:
            await self.close(code=4001)
            return
        
        self.user = user
        print(self.user)

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    # Handles messages receive from the connected client,
    # Receives the messages and save to the database
    # Then send that save instance to the clients group
    async def receive_json(self, content, **kwargs):
        try:
            msg_type = content.get('type')
            if msg_type == 'message.send':
                text = content.get('content', "").strip()
                text_content = content.get('content_type', "").strip()
                reply_to_id = content.get("reply_to")
                reply_to_id = int(reply_to_id) if reply_to_id else None
                
                if not text:
                    return
                

                message = await self.create_message(
                    self.reference_code,
                    self.user,
                    text,
                    text_content,
                    reply_to_id
                )

                payload = {
                    "type": "message.broadcast",
                    **message,
                    "conversation": self.reference_code
                }
                # after saving the message into the database, we broadcast the same information to the group then send to the groups layer

                await self.channel_layer.group_send(self.group_name, payload)
                
        except Exception as e:
            import traceback
            traceback.print_exc()
            await self.send_json({"error": str(e)})

    # handles events sent to the group
    # Receives broadcast events and forwards them to each socket
    # Handler called by group_send with the type "message.broadcast"
    async def message_broadcast(self, event):
        # forward to websocket clients
        event["type"] = "message"
        await self.send_json(event)


    # DB helpers
    @database_sync_to_async
    def create_message(self, reference_code, user, text,text_content,reply_to_id):
        from django.apps import apps
        Message = apps.get_model('Message', 'Message')
        Conversation = apps.get_model('Message', 'Conversation')

        conv = Conversation.objects.get(reference_code=reference_code)

        msg = Message.objects.create(
            conversation=conv,
            sender=user,
            content=text,
            content_type=text_content,
            reply_to_id=reply_to_id,
            created_at=timezone.now()
        )

        msg = Message.objects.select_related(
            "sender",
            "reply_to",
            "reply_to__sender"
        ).get(id=msg.id)

        return {
            "id": msg.id,
            "content": msg.content,
            "content_type":msg.content_type,
            "created_at": msg.created_at.isoformat(),
            "sender": {
                "id": msg.sender.id,
                "first_name": msg.sender.first_name,
                "last_name": msg.sender.last_name,
                "email": msg.sender.email,
                "avatar": msg.sender.avatar,
            },
            "reply_to": {
                "id": msg.reply_to.id,
                "content": msg.reply_to.content,
                "content_type":msg.content_type,
                "sender": {
                    "id": msg.reply_to.sender.id,
                    "first_name": msg.reply_to.sender.first_name,
                    "last_name": msg.reply_to.sender.last_name,
                    "avatar": msg.reply_to.sender.avatar,
                }
            } if msg.reply_to else None
        }

    @database_sync_to_async
    def get_conversation(self, reference_code):
        """Get conversation with participants"""
        from django.apps import apps
        Conversation = apps.get_model('Message', 'Conversation')
        return Conversation.objects.prefetch_related('participants').get(reference_code=reference_code)
    
    @database_sync_to_async
    def get_user_from_scope(self):
        """
        Default: attempt to use scope["user"] (AuthMiddlewareStack) which supports session auth.
        Additionally: support token via querystring ?token=JWT... (common pattern)
        Modify this for your auth (SimpleJWT, DRF token, etc).
        """
        # If already authenticated via session:
        if getattr(self.scope, "user", None) and self.scope["user"].is_authenticated:
            return self.scope["user"]

        # Fallback: try token in query string
        query_string = self.scope.get("query_string", b"").decode()
        
        # parse token param
        import urllib.parse
        qs = urllib.parse.parse_qs(query_string)
        token_list = qs.get("token") or qs.get("access_token")
        if not token_list:
            return None
        token = token_list[0]

        # Example for SimpleJWT:

        from rest_framework_simplejwt.authentication import JWTAuthentication
        jwt_auth = JWTAuthentication()
        validated_token = jwt_auth.get_validated_token(token)
        user = jwt_auth.get_user(validated_token)
        return user
