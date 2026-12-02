from .imports import * 
from falaxart_app.models.comment_models import *
from .user_serializers import *

class CommentSerializer(serializers.ModelSerializer):
    usuario = UsuarioSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ('id', 
                'usuario',
                'publication',
                'contenido',
                'created_at')
        read_only_fields = ('usuario',)