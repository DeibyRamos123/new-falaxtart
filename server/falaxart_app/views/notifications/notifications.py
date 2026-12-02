from falaxart_app.views.imports import *
from falaxart_app.models.notification_models import Notification
from falaxart_app.serializers.notification_serializer import NotificationSerializer

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def list_notifications(request):
    qs = (
        Notification.objects
        .filter(recipient=request.user)
        .exclude(publication__is_active=False)
        .select_related('actor', 'publication')[:50]
    )
    data = NotificationSerializer(qs, many=True, context={'request': request}).data
    return Response(data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def unread_notifications_count(request):
    count = Notification.objects.filter(recipient=request.user, is_read=False).count()
    return Response({'unread_count': count}, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def mark_notifications_read(request):
    Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
    return Response(status=status.HTTP_204_NO_CONTENT)