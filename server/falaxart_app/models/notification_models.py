from .imports import *
from .publication_models import Publication
from .user_models import Usuario

class Notification(models.Model):
    TYPE_CHOICES = [
        ('follow', 'Follow'),
        ('new_publication', 'New publication'),            # someone you follow published
        ('publication_uploaded', 'Publication uploaded'),  # your own publication was uploaded
        ('comment', 'Comment'),
        ('like', 'Like'),
    ]

    recipient = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='notifications')
    actor = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='sent_notifications')
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='follow')
    publication = models.ForeignKey(
        'Publication', null=True, blank=True,
        on_delete=models.CASCADE, related_name='notifications'
    )
    comment = models.ForeignKey(
        'Comment', null=True, blank=True,
        on_delete=models.CASCADE, related_name='notifications'
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']