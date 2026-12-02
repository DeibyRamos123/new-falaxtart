from .imports import * 
from falaxart_app.models.follow_models import *

class FollowSerializer(serializers.ModelSerializer):
    class Meta:
        model = Follow
        fields = '__all__'