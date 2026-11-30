from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from .account import *

urlpatterns = [
    path('change-password/', change_password),
    path('sessions/', list_sessions),
    path('sessions/<int:id>/', close_session),
    path('sessions/close-others/', close_other_sessions),
    path('logout/', logout_view),
    path('privacy/', privacy_settings),
]