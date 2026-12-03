from falaxart_app.views.imports import *
from falaxart_app.models.like_models import Like
from falaxart_app.serializers.like_serializer import LikeSerializer
from falaxart_app.models.notification_models import Notification
from falaxart_app.models.publication_models import Publication
from falaxart_app.moderation import ensure_not_banned

@api_view(['POST', 'DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def like_publication(request, id):
    publication = get_object_or_404(Publication, id=id, is_active=True)
    liking = request.method == 'POST'

    if liking:
        ensure_not_banned(request.user)
        _, created = Like.objects.get_or_create(usuario=request.user, publication=publication)

        # notify the author, but not for your own publications and not twice
        if created and publication.usuario != request.user:
            Notification.objects.get_or_create(
                recipient=publication.usuario,
                actor=request.user,
                type='like',
                publication=publication,
            )
    else:
        Like.objects.filter(usuario=request.user, publication=publication).delete()
        Notification.objects.filter(
            recipient=publication.usuario, actor=request.user,
            type='like', publication=publication,
        ).delete()

    return Response({
        'liked': liking,
        'likes_count': Like.objects.filter(publication=publication).count(),
    }, status=status.HTTP_200_OK)