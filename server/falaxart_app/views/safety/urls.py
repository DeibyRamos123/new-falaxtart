from django.urls import path
from .safety import block_user, report_user

urlpatterns = [
    path('block/<int:id>/', block_user),
    path('report/<int:id>/', report_user),
]