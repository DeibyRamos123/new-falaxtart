from rest_framework import serializers
from .models import Usuario, Publication, Comment, Follow, Like, Notification
from django.contrib.auth.hashers import make_password

class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ('id',
                  'username', 
                  'password', 
                  'email', 
                  'first_name',
                  'last_name',
                  'date_birth',
                  'avatar',
                  'cover',
                  'biography',
                  'premium',
                  'color_theme',
                  'background',
                  'background_divs',
                  'gradient_theme',
                  'platform_user'
                  )
    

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


class FollowSerializer(serializers.ModelSerializer):
    class Meta:
        model = Follow
        fields = '__all__'

class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = '__all__'

class UserMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'username', 'first_name', 'avatar']

class PublicationMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = ['id', 'title']


class NotificationSerializer(serializers.ModelSerializer):
    actor = UserMiniSerializer(read_only=True)
    publication = PublicationMiniSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'actor', 'type', 'publication', 'is_read', 'created_at']