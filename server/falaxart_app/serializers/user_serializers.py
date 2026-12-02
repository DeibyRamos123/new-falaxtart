from .imports import *
from falaxart_app.models.user_models import *
from .default_images import DefaultImagesToNoneMixin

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


class UserMiniSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'username', 'first_name', 'avatar']