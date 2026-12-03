from django.db.models import Q, Case, When, IntegerField
from rest_framework.permissions import AllowAny
from falaxart_app.views.imports import *
from falaxart_app.models.user_models import Usuario
from falaxart_app.models.publication_models import Publication
from falaxart_app.serializers.user_serializers import UserMiniSerializer, PublicUserSerializer
from falaxart_app.serializers.publication_serializer import PublicationSerializer
from falaxart_app.serializers.search_serializer import SearchPublicationSerializer
from falaxart_app.likes import with_likes
from falaxart_app.blocks import hidden_user_ids   # NEW

MIN_LENGTH = 2
MAX_LENGTH = 50


def get_query(request):
    return request.query_params.get('q', '').strip()[:MAX_LENGTH]


def users_queryset(q):
    return (
        Usuario.objects
        .filter(is_active=True, banned=False)
        .filter(Q(username__icontains=q) | Q(first_name__icontains=q) | Q(last_name__icontains=q))
        .annotate(rank=Case(
            # names that START with the search come first
            When(username__istartswith=q, then=0),
            When(first_name__istartswith=q, then=0),
            default=1,
            output_field=IntegerField(),
        ))
        .order_by('rank', 'username')
    )


def publications_queryset(q):
    return (
        Publication.objects
        .filter(is_active=True, usuario__banned=False)
        .filter(Q(title__icontains=q) | Q(description__icontains=q))
        .select_related('usuario')
        .order_by('-created_at')
    )


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def search_suggestions(request):
    q = get_query(request)
    if len(q) < MIN_LENGTH:
        return Response({'users': [], 'publications': []})

    hidden = hidden_user_ids(request.user)   # NEW
    ctx = {'request': request}
    return Response({
        'users': UserMiniSerializer(
            users_queryset(q).exclude(id__in=hidden)[:5], many=True, context=ctx
        ).data,
        'publications': SearchPublicationSerializer(
            publications_queryset(q).exclude(usuario_id__in=hidden)[:4], many=True, context=ctx
        ).data,
    })


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def search_results(request):
    q = get_query(request)
    if len(q) < MIN_LENGTH:
        return Response({'users': [], 'publications': []})

    hidden = hidden_user_ids(request.user)   # NEW
    ctx = {'request': request}
    return Response({
        'users': PublicUserSerializer(
            users_queryset(q).exclude(id__in=hidden)[:60], many=True, context=ctx
        ).data,
        'publications': PublicationSerializer(
            with_likes(
                publications_queryset(q).exclude(usuario_id__in=hidden), request.user
            )[:60],
            many=True, context=ctx,
        ).data,
    })