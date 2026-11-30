from falaxart_app.views.imports import *
from falaxart_app.serializer import UsuarioSerializer, PublicationSerializer, CommentSerializer
from falaxart_app.models import Publication, Follow, Notification

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def upload_publication(request):
    serializador = PublicationSerializer(data=request.data)

    if serializador.is_valid():
        publication = serializador.save(usuario=request.user)

        # 1. notification for the author: "your publication was uploaded"
        notifications = [
            Notification(
                recipient=request.user,
                actor=request.user,
                type='publication_uploaded',
                publication=publication,
            )
        ]

        # 2. notification for every follower: "someone you follow published"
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
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_profile_publications(request, id):
    publication = Publication.objects.filter(usuario=id, is_active=True)

    serializador = PublicationSerializer(publication, many=True)

    return Response(serializador.data, status=status.HTTP_200_OK)


@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def update_publication(request, id):
    publicacion = get_object_or_404(Publication, id=id)

    if publicacion.usuario != request.user:
        return Response(
            {'error': 'No tienes permiso para editar esta publicacion'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializador = PublicationSerializer(instance=publicacion, data=request.data, partial=True)

    if serializador.is_valid():
        serializador.save()
        return Response(serializador.data, status=status.HTTP_200_OK)

    return Response(serializador.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def obtain_publication(request, id):
    publicacion = get_object_or_404(Publication, id=id, is_active=True)

    serializer = PublicationSerializer(instance=publicacion)

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def publications(request):
    publications = Publication.objects.filter(is_active=True).order_by('-created_at')
    serializer = PublicationSerializer(publications, many=True)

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