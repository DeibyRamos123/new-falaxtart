from rest_framework import serializers
from .models import Usuario, Publication, Comment, Follow, Like, Notification
from django.contrib.auth.hashers import make_password
from falaxart_app.validators import validate_strong_password

DEFAULT_IMAGES = {'profile_images/default.jpg', 'cover_images/default_cover.jpg'}


class DefaultImagesToNoneMixin:
    """If the user still has the default avatar/cover, send null instead of a broken URL."""
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in ('avatar', 'cover'):
            if field in data:
                file = getattr(instance, field, None)
                if not file or file.name in DEFAULT_IMAGES:
                    data[field] = None
        return data

class UsuarioSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = '__all__'   # or your list, but include 'role'
        read_only_fields = ['role', 'banned', 'is_staff', 'is_superuser']
        extra_kwargs = {'password': {'write_only': True}}

class PublicUserSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'first_name', 'last_name', 'avatar', 'cover',
            'biography', 'color_theme', 'background', 'background_divs',
            'gradient_theme', 'platform_user', 'premium', 'role',
        ]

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

class UserMiniSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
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

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Usuario
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'date_birth']

    def validate_username(self, value):
        if len(value) < 3:
            raise serializers.ValidationError('Username must have at least 3 characters.')
        if Usuario.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('This username is already in use.')
        return value

    def validate_email(self, value):
        if Usuario.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('This email is already registered.')
        return value

    def validate_password(self, value):
        validate_strong_password(value)
        return value

    def create(self, validated_data):
        # create_user hashes the password. The raw password is never saved.
        return Usuario.objects.create_user(**validated_data)

class PrivacySerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['hide_followers', 'hide_following']