from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from .like import *

urlpatterns = [
    path('like-publication/<int:id>/', like_publication),
]