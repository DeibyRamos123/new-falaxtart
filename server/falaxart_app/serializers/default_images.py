from .imports import *

DEFAULT_IMAGES = {'profile_images/default.jpg', 'cover_images/default_cover.jpg'}


class DefaultImagesToNoneMixin:
    """If the user still has the default avatar/cover, send null instead of a broken URL."""
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in ('avatar', 'cover'):
            if field in data:
                file = getattr(instance, field, None)
                if not file or file.name in DEFAULT_IMAGES:
                    data[field] = None
        return data