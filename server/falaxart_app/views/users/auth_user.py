from falaxart_app.views.imports import *
from falaxart_app.serializer import UsuarioSerializer, RegisterSerializer, PublicUserSerializer
from falaxart_app.models import Usuario, UserSession
from falaxart_app.authentication import create_session
from rest_framework.permissions import AllowAny
from django.conf import settings
from django.core.mail import send_mail
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from falaxart_app.validators import validate_strong_password

@api_view(['POST'])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        usuario = serializer.save()
        token = create_session(request, usuario)  # CHANGED: one session per login
        return Response(
            {'token': token, 'user': UsuarioSerializer(usuario).data},  # CHANGED: token, not token.key
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def check_username(request):
    username = request.query_params.get('username', '').strip()
    if len(username) < 3:
        return Response({'available': False})
    taken = Usuario.objects.filter(username__iexact=username).exists()
    return Response({'available': not taken})


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username', '')
    password = request.data.get('password', '')

    usuario = get_object_or_404(Usuario, username=username)

    if not usuario.check_password(password):
        return Response({'error': 'invalid password'}, status=status.HTTP_400_BAD_REQUEST)

    token = create_session(request, usuario)  # CHANGED
    serializador = UsuarioSerializer(instance=usuario)

    return Response({'token': token, 'user': serializador.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def password_reset_request(request):
    email = request.data.get('email', '').strip()

    if email:
        for user in Usuario.objects.filter(email__iexact=email, is_active=True):
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            link = f'{settings.FRONTEND_URL}/reset-password/{uid}/{token}'
            send_mail(
                'Reset your Falaxguild password',
                f'Hi {user.username},\n\nUse this link to choose a new password:\n{link}\n\n'
                'If you did not ask for this, ignore this email.',
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
            )

    # same answer whether the email exists or not, so nobody can discover which emails are registered
    return Response({'message': 'If that email exists, we sent a link.'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    uid = request.data.get('uid', '')
    token = request.data.get('token', '')
    password = request.data.get('password', '')

    try:
        user = Usuario.objects.get(pk=urlsafe_base64_decode(uid).decode())
    except (Usuario.DoesNotExist, ValueError, TypeError, OverflowError):
        user = None

    if user is None or not default_token_generator.check_token(user, token):
        return Response({'error': 'This link is invalid or has expired.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        validate_strong_password(password, user)
    except DjangoValidationError as e:
        return Response({'error': e.messages}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(password)
    user.save()
    Token.objects.filter(user=user).delete()  # closes the old sessions
    return Response({'message': 'Password updated.'}, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([TokenAuthentication]) # define como se autentica el usuario
@permission_classes([IsAuthenticated]) # define que solo los usuarios autenticados puedan acceder a la vista 
def profile(request, id):

    usuario = get_object_or_404(Usuario, id=id)

    serializador = UsuarioSerializer(instance=usuario)

    # return Response("you are login with {}".format(request.user.username), status=status.HTTP_200_OK)

    return Response(serializador.data, status=status.HTTP_200_OK)


#pagina de home
@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def me (request):
    serializador = UsuarioSerializer(instance=request.user)

    # return Response("you are login with {}".format(request.user.username), status=status.HTTP_200_OK)

    return Response(serializador.data, status=status.HTTP_200_OK)



@api_view(['PUT'])
@authentication_classes([TokenAuthentication]) #identificamos que para acceder a la vista toca con una validacion JWT
@permission_classes([IsAuthenticated]) # Nos permite ingresar solo si el usuario hizo log in
def update_profile(request): # definimos la función que nos permitira actualizar

    usuario = request.user #preguntamos por el usuario logeado y lo guardamos en la variable "usuario"

    # hacemos uso de un serializador para validar y convertir a JSON (similar a un formulario de django)
    # como con request.data obtenemos la peticion en json que nos manda el cliente se la pasamos al server
    # partial permite la actualizacion no requiera todos los campos
    serializador = UsuarioSerializer(instance=usuario, data=request.data, partial=True) 

    # validamos si los datos de la petición son validos
    if serializador.is_valid():
        serializador.save()   # si son validos guardar en la bd
        """ cuando termine retornar una respuesta en json con el codigo de estado 200.
            devolvemos la informacion de la petición 
        """
        return Response(serializador.data, status=status.HTTP_200_OK) 

    return Response({'error':'ocurrio un error al capturar al usuario o al actualizar datos'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@authentication_classes([OptionalSessionAuthentication])
@permission_classes([AllowAny])
def obtain_user_by_username(request, username):
    usuario = get_object_or_404(Usuario, username=username)
    serializer_class = UsuarioSerializer if request.user == usuario else PublicUserSerializer
    return Response(serializer_class(instance=usuario).data, status=status.HTTP_200_OK)