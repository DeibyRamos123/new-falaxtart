from .imports import *
from falaxart_app.models.publication_models import Publication

class SearchPublicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Publication
        fields = ['id', 'title', 'content']