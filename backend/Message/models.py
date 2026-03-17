from django.db import models
from core.models import BaseModel
from User.models import User
from django.utils import timezone




class Category(BaseModel):
    name = models.CharField(
        null=False, unique=True, blank=False, max_length=150
    )
    def __str__(self):
        return f'{self.name}'



class Conversation(BaseModel):
    class ConversationType(models.TextChoices):
        GROUP = 'group'
        PRIVATE = 'private'
    
    reference_code = models.CharField(max_length=20, unique=True, editable=False, default='tttt02000')
    name = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="Optional to group type conversation"
    )
    description = models.TextField(
        null=True, blank=True,
        default=""
    )
    conversation_type = models.CharField(
        max_length=20,
        choices=ConversationType.choices,
        default=ConversationType.PRIVATE)
    participants = models.ManyToManyField(User, related_name='conversations')
    creator = models.ForeignKey(User, on_delete=models.DO_NOTHING,null=False, blank=False, related_name="creator", default=1)
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        null=True   # temporary
    )
    
    def __str__(self):
        return f'{self.name}'
    
    def save(self, *args, **kwargs):
        if not self.pk: #creating
            super().save(*args, **kwargs)
            self.reference_code = f'convo-{timezone.now().year}-{str(self.pk).zfill(6)}'
            return super().save(update_fields=['reference_code'])
        
        return super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']



class Message(BaseModel):
    class ContentType(models.TextChoices):
        TEXT = "text"
        IMAGE = "image"
        VIDEO = "video"

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField(null=False)
    content_type = models.CharField(
        max_length=50,
        default=ContentType.TEXT, 
        choices=ContentType.choices
        )
    reply_to = models.ForeignKey(
        "self",
        blank=True,
        null=True,
        on_delete=models.SET_NULL,
        related_name="replies"
    )

    def __str__(self):
        return f'{self.sender.first_name} {self.content[:30]}'
    




class Notification(BaseModel):
    to = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    content = models.TextField()
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f'{self.to.first_name} {self.content[:10]}'
    


