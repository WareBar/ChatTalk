from django.urls import path, include
from rest_framework.routers import DefaultRouter
from Message.views import (
    ConversationViewSet,
    MessageViewSet,
    NotificationViewSet,
    CategoryViewSet
)

router = DefaultRouter()
router.register('conversation',ConversationViewSet, basename='conversation')
router.register('message',MessageViewSet, basename='message')
router.register('notification',NotificationViewSet, basename='notification')
router.register('category',CategoryViewSet, basename='category')

urlpatterns = [
    path('api/',include(router.urls)),
]
