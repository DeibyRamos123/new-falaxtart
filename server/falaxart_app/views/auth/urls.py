from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from .auth_user import *

urlpatterns = [
    path('register/',register, name='register'),
    path('login/', login, name='login'),
    path('check-username/', check_username),
    path('password-reset/', password_reset_request),
    path('password-reset-confirm/', password_reset_confirm),
]