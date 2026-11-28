export function ProfileButtons({ currentUser, onClick, params, handleFollow, siguiendo, handleUnfollow, isLoading, accessToken, borderCondition, managing, onToggleManage }) {


    if (isLoading && accessToken) {
        return (
            <div>
                <button className="profile-info__user-edit-profile-btn" disabled>
                    Seguir
                </button>
            </div>
        );
    }


    if (!currentUser) {
        return (
            <div className="profile-info-container">
                <button
                    className="profile-info__user-edit-profile-btn"
                    style={borderCondition}
                    onClick={onClick}
                >
                    Editar perfil
                </button>
                <button
                    type="button"
                    className="profile-info__user-edit-profile-btn"  // same class as Editar perfil
                    style={borderCondition}                          // if the other button uses it
                    onClick={onToggleManage}
                >
                    {managing ? 'finalizar' : 'eliminar publicaciones'}
                </button>
            </div>
        );
    }

    // 2. Si no está logeado (y no es su perfil, ya excluido por el if anterior), no hacemos nada o mostramos solo "Seguir" deshabilitado.
    if (accessToken == null) {
        return (
            <div>
                <button
                    className="profile-info__user-edit-profile-btn"
                    style={borderCondition}
                    disabled
                >
                    Seguir
                </button>
            </div>
        );
    }

    // A partir de aquí, sabemos que NO es el perfil propio y el usuario está LOGEADO.

    // 3. Si ya está siguiendo, muestra 'Dejar de seguir'.
    if (siguiendo) {
        return (
            <div>
                <button
                    className="profile-info__user-edit-profile-btn"
                    style={borderCondition}
                    onClick={handleUnfollow} // 🛑 Necesitas crear esta función para DELETE
                >
                    Dejar de seguir
                </button>
            </div>
        );
    }

    // 4. Si NO está siguiendo, muestra 'Seguir'.
    return (

        <div>
            <button
                className="profile-info__user-edit-profile-btn"
                style={borderCondition}
                onClick={handleFollow} // Esta función debe hacer el POST
            >
                Seguir
            </button>
        </div>
    );
}
