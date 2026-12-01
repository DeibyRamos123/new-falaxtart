from falaxart_app.views.imports import *
from falaxart_app.serializer import CommentSerializer
from falaxart_app.models import Comment, Publication, Notification
from rest_framework.permissions import AllowAny


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def comments(request):  # FIXED: was "requets"
    comments = Comment.objects.all().order_by('-created_at')
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def obtain_comment_publication(request, pub_id):
    comments = Comment.objects.filter(publication_id=pub_id).order_by('-created_at')
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def obtain_comment(request, id):
    comment = get_object_or_404(Comment, id=id)
    serializer = CommentSerializer(instance=comment)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def create_comment(request):
    serializer = CommentSerializer(data=request.data)

    if serializer.is_valid():
        comment = serializer.save(usuario=request.user)
        publication = comment.publication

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
    comment = get_object_or_404(Comment, id=id)

    if comment.usuario != request.user:  # FIXED: was comment.user
        return Response(
            {'message': 'No cuentas con los permisos para realizar esta acción'},
            status=status.HTTP_403_FORBIDDEN
        )

    comment.delete()  # its notification is deleted too (on_delete=CASCADE)
    return Response(status=status.HTTP_204_NO_CONTENT)