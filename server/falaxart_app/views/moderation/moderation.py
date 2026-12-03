from django.core.paginator import Paginator
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from falaxart_app.views.imports import TokenAuthentication
from falaxart_app.models import Usuario, Publication, Report
from falaxart_app.moderation import (
    DURATIONS, RANK, IsStaffOrAdmin, IsAdminRole, ensure_higher_rank,
)
from falaxart_app.serializers.user_serializers import ModerationUserSerializer, ModerationPublicationSerializer
from falaxart_app.serializers.user_serializers import ReportSerializer

PAGE_SIZE = 15


def get_query(request):
    return request.query_params.get('q', '').strip()[:50]


def paginated(request, queryset, serializer_class):
    try:
        page = max(int(request.query_params.get('page', 1)), 1)
    except ValueError:
        page = 1

    paginator = Paginator(queryset, PAGE_SIZE)
    page_obj = paginator.get_page(page)
    return Response({
        'results': serializer_class(page_obj.object_list, many=True, context={'request': request}).data,
        'count': paginator.count,
        'page': page_obj.number,
        'pages': paginator.num_pages,
    })


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def moderation_users(request):
    q = get_query(request)
    qs = (Usuario.objects
      .annotate(pending_reports=Count('reports_received', filter=Q(reports_received__status='pending')))
      .order_by('-date_joined'))
    if q:
        qs = qs.filter(
            Q(username__icontains=q) | Q(first_name__icontains=q)
            | Q(last_name__icontains=q) | Q(email__icontains=q)
        )
    return paginated(request, qs, ModerationUserSerializer)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def ban_user(request, id):
    target = get_object_or_404(Usuario, id=id)
    ensure_higher_rank(request.user, target)

    duration = request.data.get('duration')

    if duration == 'none':                       # remove every ban
        target.banned, target.banned_until, target.ban_label = False, None, ''
    elif duration == 'permanent':
        target.banned, target.banned_until, target.ban_label = True, None, ''
    elif duration in DURATIONS:
        delta, label = DURATIONS[duration]
        target.banned = False
        target.banned_until = timezone.now() + delta
        target.ban_label = label
    else:
        return Response({'message': 'Invalid duration.'}, status=status.HTTP_400_BAD_REQUEST)

    target.save(update_fields=['banned', 'banned_until', 'ban_label'])

    if duration == 'none':
        Report.objects.filter(reported=target, status='pending').update(status='reviewed')

    return Response(ModerationUserSerializer(target, context={'request': request}).data)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def comment_ban_user(request, id):
    target = get_object_or_404(Usuario, id=id)
    ensure_higher_rank(request.user, target)

    duration = request.data.get('duration')

    if duration == 'none':
        target.comment_banned_until, target.comment_ban_label = None, ''
    elif duration in DURATIONS:                  # no "permanent" here: a permanent ban already covers it
        delta, label = DURATIONS[duration]
        target.comment_banned_until = timezone.now() + delta
        target.comment_ban_label = label
    else:
        return Response({'message': 'Invalid duration.'}, status=status.HTTP_400_BAD_REQUEST)

    target.save(update_fields=['comment_banned_until', 'comment_ban_label'])
    return Response(ModerationUserSerializer(target, context={'request': request}).data)


@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminRole])
def update_user_admin(request, id):
    target = get_object_or_404(Usuario, id=id)
    fields = []

    if 'role' in request.data:
        role = request.data['role']
        if role not in RANK:
            return Response({'message': 'Invalid role.'}, status=status.HTTP_400_BAD_REQUEST)
        if target.id == request.user.id and role != target.role:
            raise PermissionDenied({'message': 'You cannot change your own role.'})
        target.role = role
        fields.append('role')

    if 'premium' in request.data:
        if not isinstance(request.data['premium'], bool):
            return Response({'message': 'Invalid value.'}, status=status.HTTP_400_BAD_REQUEST)
        target.premium = request.data['premium']
        fields.append('premium')

    if fields:
        target.save(update_fields=fields)
    return Response(ModerationUserSerializer(target, context={'request': request}).data)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def moderation_publications(request):
    q = get_query(request)
    qs = Publication.objects.filter(is_active=True).select_related('usuario').order_by('-created_at')
    if q:
        qs = qs.filter(
            Q(title__icontains=q) | Q(description__icontains=q) | Q(usuario__username__icontains=q)
        )
    return paginated(request, qs, ModerationPublicationSerializer)


@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def moderation_delete_publication(request, id):
    publication = get_object_or_404(
        Publication.objects.select_related('usuario'), id=id, is_active=True
    )
    if RANK[request.user.role] < RANK[publication.usuario.role]:
        raise PermissionDenied({'message': 'You cannot moderate this publication.'})

    publication.is_active = False
    publication.save(update_fields=['is_active'])
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def user_reports(request, id):
    target = get_object_or_404(Usuario, id=id)
    reports = target.reports_received.select_related('reporter')[:100]
    return Response(ReportSerializer(reports, many=True, context={'request': request}).data)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsStaffOrAdmin])
def review_reports(request, id):
    target = get_object_or_404(Usuario, id=id)
    target.reports_received.filter(status='pending').update(status='reviewed')
    return Response({'reports_pending': 0})