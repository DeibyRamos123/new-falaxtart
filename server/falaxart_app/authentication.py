import hashlib
import secrets
from datetime import timedelta

from django.utils import timezone
from rest_framework import exceptions
from rest_framework.authentication import TokenAuthentication

from falaxart_app.models.user_models import UserSession


def hash_token(raw_key):
    return hashlib.sha256(raw_key.encode()).hexdigest()


def describe_device(request):
    ua = request.META.get('HTTP_USER_AGENT', '')

    # the order matters: Edge and Chrome also contain "Safari" in their user agent
    if 'Edg/' in ua: browser = 'Edge'
    elif 'OPR/' in ua: browser = 'Opera'
    elif 'Firefox/' in ua: browser = 'Firefox'
    elif 'Chrome/' in ua: browser = 'Chrome'
    elif 'Safari/' in ua: browser = 'Safari'
    else: browser = 'Unknown browser'

    # Android also contains "Linux", and iPhone also contains "Mac OS X"
    if 'Windows' in ua: system = 'Windows'
    elif 'Android' in ua: system = 'Android'
    elif 'iPhone' in ua or 'iPad' in ua: system = 'iOS'
    elif 'Mac OS X' in ua: system = 'macOS'
    elif 'Linux' in ua: system = 'Linux'
    else: system = 'Unknown system'

    return f'{browser} on {system}'


def get_client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def create_session(request, user):
    """Creates one session per login and returns the raw token for the client."""
    raw_key = secrets.token_hex(20)
    UserSession.objects.create(
        user=user,
        key_hash=hash_token(raw_key),
        device=describe_device(request),
        ip_address=get_client_ip(request),
    )
    return raw_key


class SessionTokenAuthentication(TokenAuthentication):
    def authenticate_credentials(self, key):
        try:
            session = UserSession.objects.select_related('user').get(key_hash=hash_token(key))
        except UserSession.DoesNotExist:
            raise exceptions.AuthenticationFailed('Invalid token.')

        if not session.user.is_active:
            raise exceptions.AuthenticationFailed('User inactive or deleted.')

        # update "last used" at most once per minute, to avoid a write on every request
        if timezone.now() - session.last_used > timedelta(minutes=1):
            session.last_used = timezone.now()
            session.save(update_fields=['last_used'])

        # request.auth will be this session, so a view knows which one is the current one
        return (session.user, session)


class OptionalSessionAuthentication(SessionTokenAuthentication):
    """Valid token -> the user. No token or an invalid one -> guest (no 401)."""

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except exceptions.AuthenticationFailed:
            return None