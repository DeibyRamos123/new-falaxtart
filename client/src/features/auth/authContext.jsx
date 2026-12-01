import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { BACKEND_URL } from "../../services/config";

export const AuthContext = createContext();

const ME_URL = `${BACKEND_URL}/falaxart/api/users/v1/me/`;

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [colorTheme, setColorTheme] = useState(null);
    const [bgTheme, setBgTheme] = useState(null);
    const [bgDivsTheme, setBgDivsTheme] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const applyUser = (data, token) => {
        setUser(data);
        setAccessToken(token);
        setColorTheme(data.color_theme);
        setBgTheme(data.background);
        setBgDivsTheme(data.background_divs);
    };

    const clearSession = () => {
        setUser(null);
        setAccessToken(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
    };

    const loadUser = async () => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            setUser(null);
            setLoading(false);   // guests: nothing to wait for
            return;
        }

        try {
            const res = await axios.get(ME_URL, { headers: { Authorization: `Token ${token}` } });
            applyUser(res.data, token);
        } catch {
            clearSession();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const login = (userData, token) => {
        localStorage.setItem('access_token', token);
        applyUser(userData, token);
        setLoading(false);
    };

    const logout = () => clearSession();

    return (
        <AuthContext.Provider value={{
            user, accessToken, login, logout, loading,
            isAuthenticated: !!accessToken,
            loadUser, colorTheme, bgDivsTheme, bgTheme,
        }}>
            {children}
        </AuthContext.Provider>
    );
}