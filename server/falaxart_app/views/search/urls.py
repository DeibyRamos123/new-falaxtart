from django.urls import path
from .search import search_suggestions, search_results

urlpatterns = [
    path('suggestions/', search_suggestions),
    path('results/', search_results),
]