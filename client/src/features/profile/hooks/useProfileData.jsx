import { useState, useEffect } from "react";
import { obtainUserByUsername } from "../../../services/usuarios.api";
import { loadUserPublications } from "../../publications/services/publications.api";

export function useProfileData(username) {
    const [usuario, setUsuario] = useState(null);
    const [publicaciones, setPublicaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // 1. first we need the user, to know their id
                const userResponse = await obtainUserByUsername(username);
                setUsuario(userResponse.data);

                // 2. then we can ask for their publications
                const publicationsResponse = await loadUserPublications(userResponse.data.id);
                setPublicaciones(publicationsResponse.data);
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [username, reloadKey]);

    return { usuario, publicaciones, loading, error, reload: () => setReloadKey((k) => k + 1) };
}