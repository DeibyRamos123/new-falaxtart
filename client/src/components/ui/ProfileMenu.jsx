import React, { useEffect } from 'react'
import '../../styles/ProfileMenu.css'
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/useAuth';
import { logoutRequest } from '../../features/settings/services/account.api';

const STAFF_ROLES = ['staff', 'admin'];

export function ProfileMenu({ avatar, username, linkState, id }) {
    const defaultImg = 'https://i.pinimg.com/736x/7c/ee/6f/7cee6fa507169843e3430a90dd5377d4.jpg';
    const navigate = useNavigate();
    const { user, logout, loading } = useAuth();

    const canSeePanel = STAFF_ROLES.includes(user?.role);

    const handleLogout = async () => {
        try {
            await logoutRequest(); // closes this device's session on the server
        } catch {
            /* the token may already be invalid, we log out anyway */
        }
        logout();
    };

    useEffect(() => {
        if (!loading && !user) navigate('/');
    }, [user, loading, navigate]);

    return (
        <div className="profile-menu">
            <img src={avatar || defaultImg} alt={username || 'No hay username'} className="profile-menu__avatar" />
            <nav className={`profile-menu__links ${linkState ? 'profile-menu__links--active' : ''}`}>
                <Link to={`/profile/${id}`} className="profile-menu__links__element">Profile</Link>
                <Link to="/settings" className="profile-menu__links__element">Settings</Link>
                {canSeePanel && (
                    <Link to="/control-panel" className="profile-menu__links__element">Control panel</Link>
                )}
                <button className="profile-menu__links__element" onClick={handleLogout}>Log out</button>
            </nav>
        </div>
    );
}