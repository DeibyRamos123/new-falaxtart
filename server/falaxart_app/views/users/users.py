from falaxart_app.views.imports import *
from falaxart_app.models.user_models import *
from falaxart_app.serializers.user_serializers import *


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
    viewer = request.user

    # whoever was blocked gets a plain 404, so they can't tell they were blocked
    if viewer.is_authenticated and Block.objects.filter(blocker=usuario, blocked=viewer).exists():
        raise Http404

    serializer_class = UsuarioSerializer if viewer == usuario else PublicUserSerializer
    data = dict(serializer_class(instance=usuario, context={'request': request}).data)
    data['blocked_by_me'] = (
        viewer.is_authenticated
        and Block.objects.filter(blocker=viewer, blocked=usuario).exists()
    )
    return Response(data, status=status.HTTP_200_OK)