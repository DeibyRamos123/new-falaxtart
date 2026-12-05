from .imports import *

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
    banned_until = models.DateTimeField(null=True, blank=True)
    ban_label = models.CharField(max_length=20, blank=True)
    comment_banned_until = models.DateTimeField(null=True, blank=True)
    comment_ban_label = models.CharField(max_length=20, blank=True)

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


class Block(models.Model):
    blocker = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='blocks_made')
    blocked = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='blocks_received')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['blocker', 'blocked'], name='unique_block')]


class Report(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('reviewed', 'Reviewed')]

    reporter = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='reports_made')
    reported = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='reports_received')
    reason = models.TextField(max_length=500)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(fields=['reporter', 'reported'], name='unique_report')
        ]