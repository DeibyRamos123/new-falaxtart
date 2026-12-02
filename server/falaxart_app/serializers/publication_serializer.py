from .imports import *
from falaxart_app.models.publication_models import *
from .user_serializers import *

class PublicationSerializer(serializers.ModelSerializer):
    usuario = UsuarioSerializer(read_only=True)

    class Meta:
        model = Publication
        fields = ('id', 
                  'usuario',
                  'title',
                  'content',
                  'description',
                  'created_at',
                  'for_sale',
                  'platform_publication',
                  'tag2'
                  )
        read_only_fields = ('usuario',)


class PublicationMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = ['id', 'title']
