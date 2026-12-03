from rest_framework import viewsets
from rest_framework import status
from django.shortcuts import get_object_or_404
from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from falaxart_app.authentication import SessionTokenAuthentication as TokenAuthentication
from falaxart_app.authentication import OptionalSessionAuthentication
from rest_framework.permissions import AllowAny
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.http import Http404
from falaxart_app.blocks import hidden_user_ids
from falaxart_app.models import Block
