from falaxart_app.views.imports import *
from falaxart_app.serializers.publication_serializer import PublicationSerializer
from falaxart_app.models.publication_models import Publication
from falaxart_app.models.follow_models import Follow
from falaxart_app.models.notification_models import Notification
from rest_framework.permissions import AllowAny
from falaxart_app.likes import with_likes
from falaxart_app.moderation import ensure_can_publish, ensure_can_comment, ensure_not_banned

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def upload_publication(request):
    ensure_can_publish(request.user)
    serializador = PublicationSerializer(data=request.data)

    if serializador.is_valid():
        publication = serializador.save(usuario=request.user)

        notifications = [
            Notification(
                recipient=request.user,
                actor=request.user,
                type='publication_uploaded',
                publication=publication,
            )
        ]

        follower_ids = Follow.objects.filter(following=request.user).values_list('follower_id', flat=True)
        notifications += [
            Notification(
                recipient_id=follower_id,
                actor=request.user,
                type='new_publication',
                publication=publication,
            )
            for follower_id in follower_ids
        ]

        Notification.objects.bulk_create(notifications)

        return Response({"publication": serializador.data}, status=status.HTTP_201_CREATED)
    return Response(serializador.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def user_profile_publications(request, id):

    if int(id) in hidden_user_ids(request.user):
        return Response([], status=status.HTTP_200_OK)
    
    qs = with_likes(Publication.objects.filter(usuario=id, is_active=True), request.user)
    serializador = PublicationSerializer(qs, many=True, context={'request': request})
    return Response(serializador.data, status=status.HTTP_200_OK)


@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def update_publication(request, id):
    ensure_can_publish(request.user)
    publicacion = get_object_or_404(Publication, id=id, is_active=True)  # CHANGED

    if publicacion.usuario != request.user:
        return Response(
            {'error': 'No tienes permiso para editar esta publicacion'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializador = PublicationSerializer(instance=publicacion, data=request.data, partial=True, context={'request': request})

    if serializador.is_valid():
        serializador.save()
        return Response(serializador.data, status=status.HTTP_200_OK)

    return Response(serializador.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def obtain_publication(request, id):
    base = (
        Publication.objects
        .filter(is_active=True)
        .exclude(usuario_id__in=hidden_user_ids(request.user))
    )
    publicacion = get_object_or_404(with_likes(base, request.user), id=id)
    serializer = PublicationSerializer(instance=publicacion, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def publications(request):
    hidden = hidden_user_ids(request.user)
    base = Publication.objects.filter(is_active=True).exclude(usuario_id__in=hidden)
    qs = with_likes(base, request.user).order_by('-created_at')
    serializer = PublicationSerializer(qs, many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_publication(request, id):
    publicacion = get_object_or_404(Publication, id=id, is_active=True)

    if publicacion.usuario != request.user:
        return Response(
            {'error': 'No tienes permiso para eliminar esta publicacion'},
            status=status.HTTP_403_FORBIDDEN
        )

    publicacion.is_active = False
    publicacion.save(update_fields=['is_active'])
    return Response(status=status.HTTP_204_NO_CONTENT)