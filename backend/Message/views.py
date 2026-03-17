from rest_framework.viewsets import ModelViewSet
from Message.serializers import ConversationSerializer, CategorySerializer,MessageSerializer, NotificationSerializer, ParticipantActionSerializer
from Message.models import Conversation, Message, Notification, Category
from django.core.exceptions import FieldError, ValidationError as DjangoValidationError # Import Django's ValidationErrors
from rest_framework.permissions import AllowAny, IsAuthenticated
from core.mixins import PermissionMixin, AdminOnlyMixin, DateFilterViewSetMixin, SearchMixin
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from rest_framework.response import Response
from Message.mixins import ParticipantActionMixin



class ConversationViewSet(PermissionMixin, ParticipantActionMixin, SearchMixin, DateFilterViewSetMixin, ModelViewSet):
    queryset = Conversation.objects.select_related('category').prefetch_related('participants',"messages").all()
    serializer_class = ConversationSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['category', 'name','participants']
    search_fields = ["name"]


    @action(detail=True, methods=["post"], url_path="add-participants")
    def add_participants(self, request, pk=None):
        conversation = self.get_object()
        added_users = self._perform_participant_action(request, conversation, action_type="add")
        return Response({"added": added_users}, status=200)

    @action(detail=True, methods=["post"], url_path="remove-participants")
    def remove_participants(self, request, pk=None):
        user_requesting_action = request.user
        
        conversation = self.get_object()
        removed_users = self._perform_participant_action(request, conversation, action_type="remove")
        return Response({"removed": removed_users}, status=200)



class MessageViewSet(PermissionMixin,ModelViewSet, DateFilterViewSetMixin):
    queryset = Message.objects.select_related("sender","reply_to","reply_to__sender").all().order_by("-created_at")
    serializer_class = MessageSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['conversation']




class NotificationViewSet(DateFilterViewSetMixin, ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

class CategoryViewSet(PermissionMixin, DateFilterViewSetMixin, ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None



