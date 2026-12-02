from .imports import *
from falaxart_app.models.notification_models import *
from .user_serializers import *
from .publication_serializer import *

class NotificationSerializer(serializers.ModelSerializer):
    actor = UserMiniSerializer(read_only=True)
    publication = PublicationMiniSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'actor', 'type', 'publication', 'is_read', 'created_at']
