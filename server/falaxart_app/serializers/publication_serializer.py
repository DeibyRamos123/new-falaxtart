from .imports import *
from falaxart_app.models.publication_models import *
from .user_serializers import *

class PublicationSerializer(serializers.ModelSerializer):
    usuario = UsuarioSerializer(read_only=True)
    likes_count = serializers.SerializerMethodField()
    liked_by_me = serializers.SerializerMethodField()

    class Meta:
        model = Publication
        fields = (
            'id',
            'usuario',
            'title',
            'content',
            'description',
            'created_at',
            'for_sale',
            'platform_publication',
            'tag2',
            'likes_count',
            'liked_by_me',
        )

    def get_likes_count(self, obj):
        if hasattr(obj, 'n_likes'):
            return obj.n_likes
        return obj.like_set.count()

    def get_liked_by_me(self, obj):
        if hasattr(obj, 'is_liked'):
            return bool(obj.is_liked)
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return False
        return obj.like_set.filter(usuario=user).exists()


class PublicationMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = ['id', 'title']
