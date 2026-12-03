from .imports import *
from falaxart_app.models.user_models import *
from .default_images import DefaultImagesToNoneMixin
from falaxart_app.moderation import *
from falaxart_app.models.publication_models import Publication

class UsuarioSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
    ban = serializers.SerializerMethodField()

    class Meta:
        model = Usuario
        fields = '__all__'   # or your list, including 'ban'
        read_only_fields = [
            'role', 'banned', 'banned_until', 'ban_label',
            'comment_banned_until', 'comment_ban_label',
            'is_staff', 'is_superuser', 'premium', 'is_active',
        ]
        extra_kwargs = {'password': {'write_only': True}}

    def get_ban(self, obj):
        return ban_summary(obj)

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


class ModerationUserSerializer(DefaultImagesToNoneMixin, serializers.ModelSerializer):
    ban = serializers.SerializerMethodField()
    reports_pending = serializers.SerializerMethodField()

    class Meta:
        model = Usuario
        fields = ['id', 'username', 'first_name', 'last_name', 'email',
                  'avatar', 'role', 'premium', 'date_joined', 'ban', 'reports_pending']

    def get_ban(self, obj):
        return ban_summary(obj)

    def get_reports_pending(self, obj):
        if hasattr(obj, 'pending_reports'):          # annotated in the list view: no extra queries
            return obj.pending_reports
        return obj.reports_received.filter(status='pending').count()


class ModerationPublicationSerializer(serializers.ModelSerializer):
    usuario = UserMiniSerializer(read_only=True)

    class Meta:
        model = Publication
        fields = ['id', 'title', 'content', 'created_at', 'usuario']


class ReportSerializer(serializers.ModelSerializer):
    reporter = UserMiniSerializer(read_only=True)

    class Meta:
        model = Report
        fields = ['id', 'reporter', 'reason', 'status', 'created_at']
