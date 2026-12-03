from django.urls import path
from .moderation import (
    moderation_users, ban_user, comment_ban_user, update_user_admin,
    moderation_publications, moderation_delete_publication, user_reports, review_reports
)

urlpatterns = [
    path('users/', moderation_users),
    path('users/<int:id>/ban/', ban_user),
    path('users/<int:id>/comment-ban/', comment_ban_user),
    path('users/<int:id>/', update_user_admin),
    path('publications/', moderation_publications),
    path('publications/<int:id>/', moderation_delete_publication),
    path('users/<int:id>/reports/', user_reports),
    path('users/<int:id>/reports/review/', review_reports),
]