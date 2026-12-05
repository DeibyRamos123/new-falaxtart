from datetime import timedelta

from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from falaxart_app.views.imports import TokenAuthentication
from falaxart_app.models.user_models import Usuario, Block, Report
from falaxart_app.models.follow_models import Follow
from falaxart_app.models.notification_models import Notification

REPORT_THRESHOLD = 5


def maybe_auto_ban(target):
    # staff and admins are never auto-banned, and a permanent ban already covers everything
    if target.role != 'user' or target.banned:
        return

    pending = Report.objects.filter(reported=target, status='pending').count()
    if pending != REPORT_THRESHOLD + 1:   # only when it crosses the limit, once per cycle
        return

    until = timezone.now() + timedelta(days=1)
    if target.banned_until and target.banned_until > until:   # never shorten a longer ban
        return

    target.banned_until = until
    target.ban_label = '1 day'
    target.save(update_fields=['banned_until', 'ban_label'])


@api_view(['POST', 'DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def block_user(request, id):
    target = get_object_or_404(Usuario, id=id)
    if target == request.user:
        return Response({'message': 'You cannot block yourself.'}, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'POST':
        Block.objects.get_or_create(blocker=request.user, blocked=target)
        Follow.objects.filter(
            Q(follower=request.user, following=target) | Q(follower=target, following=request.user)
        ).delete()
        Notification.objects.filter(recipient=request.user, actor=target).delete()
        return Response({'blocked': True})

    Block.objects.filter(blocker=request.user, blocked=target).delete()
    return Response({'blocked': False})


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def report_user(request, id):
    target = get_object_or_404(Usuario, id=id)
    if target == request.user:
        return Response({'message': 'You cannot report yourself.'}, status=status.HTTP_400_BAD_REQUEST)

    reason = str(request.data.get('reason', '')).strip()
    if not 10 <= len(reason) <= 500:
        return Response(
            {'reason': ['Write between 10 and 500 characters.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    if Report.objects.filter(reporter=request.user, reported=target).exists():
        return Response(
            {'message': 'You already reported this user.'},
            status=status.HTTP_409_CONFLICT
        )

    Report.objects.create(reporter=request.user, reported=target, reason=reason)
    maybe_auto_ban(target)
    return Response({'message': 'Report sent.'}, status=status.HTTP_201_CREATED)