from .imports import *
from .user_models import Usuario
from .publication_models import Publication

class Comment(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE)
    contenido = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(null=True, blank=True)   # new
    is_active = models.BooleanField(default=True)             # new