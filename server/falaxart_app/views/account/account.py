from django.core.exceptions import ValidationError as DjangoValidationError
from falaxart_app.views.imports import *
from falaxart_app.models.user_models import UserSession
from falaxart_app.serializers.auth_serializer import PrivacySerializer
from falaxart_app.validators import validate_strong_password


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    current = request.data.get('current_password', '')
    new = request.data.get('new_password', '')

    if not user.check_password(current):
        return Response({'current_password': ['Your current password is incorrect.']},
                        status=status.HTTP_400_BAD_REQUEST)
    if current == new:
        return Response({'new_password': ['The new password must be different.']},
                        status=status.HTTP_400_BAD_REQUEST)
    try:
        validate_strong_password(new, user)
    except DjangoValidationError as e:
        return Response({'new_password': e.messages}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new)
    user.save()

    # security: close every other device, keep only the current one
    UserSession.objects.filter(user=user).exclude(pk=request.auth.pk).delete()
    return Response({'message': 'Password updated.'}, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def list_sessions(request):
    current_id = request.auth.pk
    data = [
        {
            'id': s.id,
            'device': s.device or 'Unknown device',
            'ip_address': s.ip_address,
            'created_at': s.created_at,
            'last_used': s.last_used,
            'is_current': s.id == current_id,
        }
        for s in UserSession.objects.filter(user=request.user)
    ]
    return Response(data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def close_session(request, id):
    # user=request.user: you can only close your own sessions
    session = get_object_or_404(UserSession, id=id, user=request.user)
    session.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def close_other_sessions(request):
    UserSession.objects.filter(user=request.user).exclude(pk=request.auth.pk).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def logout_view(request):
    request.auth.delete()  # closes only this device's session
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET', 'PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def privacy_settings(request):
    if request.method == 'PATCH':
        serializer = PrivacySerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response(PrivacySerializer(request.user).data, status=status.HTTP_200_OK)