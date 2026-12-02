from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

# Create your models here.
class Role (models.Model):
    name = models.CharField(max_length=10, null=False)
    code = models.CharField(max_length=3, null=False)

class Usuario(AbstractUser):

    ROLE_CHOICES = [
        ('user', 'User'),
        ('staff', 'Staff'),
        ('admin', 'Admin'),
    ]
    
    PLATFORM_US = [
        ('playstation', 'Playstation'),
        ('xbox', 'Xbox'),
        ('pc', 'PC'),
        ('nintendo', 'Nintendo'),
        ('mobile', 'Mobile')
    ];

    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='user')
    date_birth = models.DateField(null=False)
    biography = models.TextField(default='Hi falaxart!')
    avatar = models.ImageField(upload_to='profile_images/', default='profile_images/default.jpg')
    cover = models.ImageField(upload_to='cover_images/', default='cover_images/default_cover.jpg')
    platform_user = models.CharField(max_length=20, choices=PLATFORM_US, default='pc')
    color_theme = models.CharField(max_length=20, default='#5D3FD3')
    background = models.CharField(max_length=20, default='#1B1C1D')
    background_divs = models.CharField(max_length=20, default='#1B1C1D')
    gradient_theme = models.CharField(max_length=20, default='#1B1C1D')
    premium = models.BooleanField(default=False)
    banned = models.BooleanField(default=False)
    hide_followers = models.BooleanField(default=False)
    hide_following = models.BooleanField(default=False)

    def __str__(self):
        return self.username

class UserSession(models.Model):
    user = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='auth_sessions')
    key_hash = models.CharField(max_length=64, unique=True)  # the token is stored hashed
    device = models.CharField(max_length=150, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-last_used']


class Publication(models.Model):
    PLATFORM_PUB = [
        ('playstation', 'Playstation'),
        ('xbox', 'Xbox'),
        ('pc', 'PC'),
        ('nintendo', 'Nintendo'),
        ('mobile', 'Mobile')
    ];

    TAG_CHOICE = [
        ('help', 'Help'),
        ('bug', 'Bug'),
        ('funny', 'funny'),
        ('lpt', 'LPT'),
        ('other', 'Other')
    ]


    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    platform_publication = models.CharField(max_length=20, choices=PLATFORM_PUB, default='pc')
    tag2 = models.CharField(max_length=20, choices=TAG_CHOICE, default='other')
    title = models.CharField(max_length=25, null=False)
    content = models.ImageField(upload_to='publications/',null=False)
    created_at = models.DateTimeField(auto_now_add=True)
    is_premium = models.BooleanField(default=False)
    description = models.TextField(null=True)
    total_likes = models.IntegerField(null=True)
    for_sale = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title


class Like(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE)
    fecha = models.DateTimeField(auto_now_add=True)

class Comment(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE)
    contenido = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(null=True, blank=True)   # new
    is_active = models.BooleanField(default=True)             # new

class Follow(models.Model):
    follower = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='user_follow')
    following = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='user_profile')


class Notification(models.Model):
    TYPE_CHOICES = [
        ('follow', 'Follow'),
        ('new_publication', 'New publication'),            # someone you follow published
        ('publication_uploaded', 'Publication uploaded'),  # your own publication was uploaded
        ('comment', 'Comment')
    ]

    recipient = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='notifications')
    actor = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='sent_notifications')
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='follow')
    publication = models.ForeignKey(
        'Publication', null=True, blank=True,
        on_delete=models.CASCADE, related_name='notifications'
    )
    comment = models.ForeignKey(
        'Comment', null=True, blank=True,
        on_delete=models.CASCADE, related_name='notifications'
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']