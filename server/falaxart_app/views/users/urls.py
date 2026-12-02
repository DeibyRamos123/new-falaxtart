from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from .users import *

urlpatterns = [
    path('profile/<int:id>', profile, name='profile'),
    path('update/', update_profile, name="update_profile"),
    path('me/', me, name='home'),
    path('user-by-username/<str:username>/', obtain_user_by_username),
]