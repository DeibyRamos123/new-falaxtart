from .imports import *
from falaxart_app.models.like_models import *

class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = '__all__'
