from datetime import timedelta
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission

DURATIONS = {
    '1m': (timedelta(minutes=1), '1 minute'),
    '1d': (timedelta(days=1), '1 day'),
    '1mo': (timedelta(days=30), '1 month'),
    '1y': (timedelta(days=365), '1 year'),
}
RANK = {'user': 0, 'staff': 1, 'admin': 2}


def _active(value):
    return value is not None and value > timezone.now()


def ban_summary(user):
    """Only active restrictions are reported, expired ones disappear by themselves."""
    temp = _active(user.banned_until)
    comment = _active(user.comment_banned_until)
    return {
        'permanent': user.banned,
        'until': user.banned_until.isoformat() if temp else None,
        'label': user.ban_label if temp else '',
        'comment_until': user.comment_banned_until.isoformat() if comment else None,
        'comment_label': user.comment_ban_label if comment else '',
    }


# ---- enforcement: call these at the start of the views ----

def ensure_not_banned(user):
    if user.banned:
        raise PermissionDenied({'code': 'banned_permanent'})


def ensure_can_publish(user):
    ensure_not_banned(user)
    if _active(user.banned_until):
        raise PermissionDenied({
            'code': 'banned_temporary',
            'label': user.ban_label,
            'until': user.banned_until.isoformat(),
        })


def ensure_can_comment(user):
    if user.banned or _active(user.comment_banned_until):
        raise PermissionDenied({'code': 'comment_banned'})


# ---- rules for the staff / admin ----

def ensure_higher_rank(actor, target):
    if actor.id == target.id or RANK[actor.role] <= RANK[target.role]:
        raise PermissionDenied({'message': 'You cannot moderate this user.'})


class IsStaffOrAdmin(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role in ('staff', 'admin'))


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == 'admin')