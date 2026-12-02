from .imports import *
from .user_models import Usuario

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