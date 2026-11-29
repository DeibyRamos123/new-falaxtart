from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from .notifications import *
from falaxart_app.views.follows.follow_user import follow_lists

urlpatterns = [
    path('follow-lists/<str:username>/', follow_lists),
    path('notifications/', list_notifications),
    path('notifications/unread-count/', unread_notifications_count),
    path('notifications/read/', mark_notifications_read),
]