from .imports import *
from .user_models import Usuario

class Follow(models.Model):
    follower = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='user_follow')
    following = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='user_profile')
