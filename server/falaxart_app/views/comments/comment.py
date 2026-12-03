from falaxart_app.views.imports import *
from falaxart_app.serializers.comment_serializer import CommentSerializer
from falaxart_app.models.comment_models import Comment
from falaxart_app.models.notification_models import Notification
from django.utils import timezone
from falaxart_app.moderation import ensure_can_comment


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def comments(request):  # FIXED: was "requets"
    comments = Comment.objects.filter(is_active=True).order_by('-created_at')
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def obtain_comment_publication(request, pub_id):
    hidden = hidden_user_ids(request.user)
    comments = (Comment.objects.filter(publication_id=pub_id, is_active=True)
                .exclude(usuario_id__in=hidden).order_by('-created_at'))
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def obtain_comment(request, id):
    comment = get_object_or_404(Comment, id=id, is_active=True)
    serializer = CommentSerializer(instance=comment)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def create_comment(request):
    ensure_can_comment(request.user)
    serializer = CommentSerializer(data=request.data)

    if serializer.is_valid():
        comment = serializer.save(usuario=request.user)
        publication = serializer.validated_data['publication']
        if publication.usuario_id in hidden_user_ids(request.user):
            return Response({'message': 'Not available.'}, status=status.HTTP_404_NOT_FOUND)

        # notify the author, but not when they comment on their own publication
        if publication.usuario != request.user:
            Notification.objects.create(
                recipient=publication.usuario,
                actor=request.user,
                type='comment',
                publication=publication,
                comment=comment,
            )

        return Response({'Comment': serializer.data}, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_comment(request, id):
    comment = get_object_or_404(Comment, id=id, is_active=True)

    if comment.usuario != request.user:
        return Response(
            {'message': 'No cuentas con los permisos para realizar esta acción'},
            status=status.HTTP_403_FORBIDDEN
        )

    comment.is_active = False
    comment.save(update_fields=['is_active'])
    # the notification pointing to this comment makes no sense anymore
    Notification.objects.filter(comment=comment).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def update_comment(request, id):
    ensure_can_comment(request.user)
    comment = get_object_or_404(Comment, id=id, is_active=True)

    if comment.usuario != request.user:
        return Response(
            {'message': 'No cuentas con los permisos para realizar esta acción'},
            status=status.HTTP_403_FORBIDDEN
        )

    contenido = str(request.data.get('contenido', '')).strip()
    if not contenido or len(contenido) > 255:
        return Response(
            {'contenido': ['The comment must have between 1 and 255 characters.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    if contenido != comment.contenido:
        comment.contenido = contenido
        comment.edited_at = timezone.now()
        comment.save(update_fields=['contenido', 'edited_at'])

    return Response(CommentSerializer(comment).data, status=status.HTTP_200_OK)