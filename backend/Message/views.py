from rest_framework import viewsets
from Message.serializers import ConversationSerializer, MessageSerializer, NotificationSerializer
from Message.models import Conversation, Message, Notification
from django.core.exceptions import FieldError, ValidationError as DjangoValidationError # Import Django's ValidationErrors
from rest_framework.permissions import AllowAny
from webpush import send_user_notification
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from webpush.models import SubscriptionInfo, PushInformation


class ConversationViewSet(viewsets.ModelViewSet):
    queryset = Conversation.objects.all()
    serializer_class = ConversationSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = self.queryset
        request_params = self.request.query_params.dict()

        if not request_params:
            pass
        try:
            # conversations = Conversation.objects.filter(**request_params)

            # filter the params, exclude the name which will use particla icontains
            filter_params = {
                k: v for k, v in request_params.items()
                if k!= 'name'
            }
            queryset = queryset.filter(**filter_params)
            # handle partial name search
            name = request_params.get('name')
            if name:
                queryset = queryset.filter(
                    name__icontains=name
                )
        except FieldError:
            raise DjangoValidationError({'error':'Invalid filter. No such fields'})
        except DjangoValidationError as e:
            raise DjangoValidationError({"error":str(e)})
        
        return queryset.order_by('-created_at')


class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer

    def get_queryset(self):
        queryset = self.queryset
        request_params = self.request.query_params.dict()
        print(request_params)
        if not request_params:
            pass
        try:
            messages = Message.objects.filter(**request_params)
        except FieldError:
            raise DjangoValidationError({'error':'Invalid filter. No such fields'})
        except DjangoValidationError as e:
            raise DjangoValidationError({"error":str(e)})
        
        queryset = messages
        return queryset.order_by('-sent_at')


class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer


    def get_queryset(self):
        queryset = self.queryset
        request_params = self.request.query_params.dict()
        print(request_params)
        if not request_params:
            pass
        try:
            notifications = Notification.objects.filter(**request_params)
        except FieldError:
            raise DjangoValidationError({'error':'Invalid filter. No such fields'})
        except DjangoValidationError as e:
            raise DjangoValidationError({"error":str(e)})
        
        queryset = notifications
        return queryset.order_by('-created_at')
    


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def notify_user(request):
    payload = {
        "head": request.data.get("head", "New Alert!"),
        "body": request.data.get("body", "You have a new notification 🎉"),
    }
    send_user_notification(user=request.user, payload=payload, ttl=1000)
    return JsonResponse({"status": "Notification sent"})



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_subscription(request):
    user = request.user
    sub_data = request.data

    if not sub_data.get("endpoint"):
        return JsonResponse({"error": "No endpoint in subscription"}, status=400)

    # Extract keys from subscription JSON
    keys = sub_data.get("keys", {})
    auth_key = keys.get("auth", "")
    p256dh_key = keys.get("p256dh", "")

    # 1️⃣ Save subscription JSON into SubscriptionInfo
    subscription, created = SubscriptionInfo.objects.get_or_create(
        endpoint=sub_data["endpoint"],  # unique identifier
        defaults={
            "browser": sub_data.get("browser", "unknown"),
            "auth": auth_key,
            "p256dh": p256dh_key,
            "user_agent": request.META.get("HTTP_USER_AGENT", ""),
        }
    )

    # 2️⃣ Create or get PushInformation linking user and subscription
    push_info, created = PushInformation.objects.get_or_create(
        user=user,
        subscription=subscription
    )

    return JsonResponse({"status": "subscription saved"})
