from django.db.models import Count, Exists, OuterRef, Value, BooleanField
from falaxart_app.models import Like


def with_likes(queryset, user):
    queryset = queryset.annotate(n_likes=Count('like', distinct=True))

    if user.is_authenticated:
        liked = Exists(Like.objects.filter(publication=OuterRef('pk'), usuario=user))
        return queryset.annotate(is_liked=liked)

    return queryset.annotate(is_liked=Value(False, output_field=BooleanField()))