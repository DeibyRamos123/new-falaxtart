from .imports import *
from falaxart_app.models.user_models import Usuario
from falaxart_app.validators import validate_strong_password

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