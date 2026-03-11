from django.db import models
from core.querysets import BaseQuerySet
from django.utils import timezone


# Create your models here.
class BaseModel(models.Model):
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = BaseQuerySet.as_manager()


    class Meta:
        abstract = True
        ordering = ["-updated_at"]