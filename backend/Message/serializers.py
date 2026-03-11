from Message.models import Message, Conversation, Notification, Category
from rest_framework import serializers
from User.serializers import UserSerializers
from User.models import User


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class ConversationSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    number_of_messages = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    participants = UserSerializers(many=True)
    # Writable version (for patch/post)
    participant_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Conversation
        fields = '__all__'

    def get_number_of_messages(self, obj) -> str:
        messages = Message.objects.filter(
            conversation_id=obj.id
        )
        return f'{len(list(messages))}'


    def get_last_message(self, obj) -> str:
        message = obj.messages.order_by("-created_at").only("content").first()
        return message.content if message else None


class ParticipantActionSerializer(serializers.Serializer):
    user_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all()
    )

class MessageSerializer(serializers.ModelSerializer):
    sender = serializers.SerializerMethodField()
    reply_to = serializers.SerializerMethodField()
    class Meta:
        model = Message
        fields = '__all__'



    def get_sender(self, obj):
        return {
            "id": obj.sender.id,
            "first_name": obj.sender.first_name,
            "last_name": obj.sender.last_name,
            "email": obj.sender.email,
            "avatar":obj.sender.avatar,
        }
    
    def get_reply_to(self, obj):
        if not obj.reply_to:
            return None

        return {
            "id": obj.reply_to.id,
            "content": obj.reply_to.content,
            "sender": {
                "id": obj.reply_to.sender.id,
                "first_name": obj.reply_to.sender.first_name,
                "last_name": obj.reply_to.sender.last_name,
                "avatar": obj.reply_to.sender.avatar,
            },
        }
    
class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
