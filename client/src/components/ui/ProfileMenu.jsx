import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faGear, faUserShield, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import '../../styles/ProfileMenu.css';
import { useAuth } from '../../features/auth/useAuth';
import { logoutRequest } from '../../features/settings/services/account.api';
import SafeImage from './SafeImage';

const DEFAULT_IMG = 'https://i.pinimg.com/736x/7c/ee/6f/7cee6fa507169843e3430a90dd5377d4.jpg';
const STAFF_ROLES = ['staff', 'admin'];

export function ProfileMenu({ avatar, username, linkState, setLinkState, id }) {
    const navigate = useNavigate();
    const { user, logout, loading } = useAuth();
    const rootRef = useRef(null);

    const canSeePanel = STAFF_ROLES.includes(user?.role);

    const handleLogout = async () => {
        try {
            await logoutRequest();
        } catch {
            /* the token may already be invalid, we log out anyway */
        }
        logout();
    };

    useEffect(() => {
        if (!loading && !user) navigate('/');
    }, [user, loading, navigate]);

    // close with a click outside or with Escape
    useEffect(() => {
        if (!linkState) return;

        const handleClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setLinkState(false);
        };
        const handleKey = (e) => e.key === 'Escape' && setLinkState(false);

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [linkState, setLinkState]);

    return (
        <div className="profile-menu" ref={rootRef}>
            <SafeImage
                src={avatar || DEFAULT_IMG}
                alt={username || 'No hay username'}
                className="profile-menu__avatar"
            />

            <nav className={`profile-menu__links ${linkState ? 'profile-menu__links--active' : ''}`}>
                <div className="profile-menu__header">
                    <SafeImage src={avatar || DEFAULT_IMG} alt="" className="profile-menu__header-avatar" />
                    <div className="profile-menu__header-text">
                        <p className="profile-menu__header-name">{user?.first_name || username}</p>
                        <p className="profile-menu__header-username">@{username}</p>
                    </div>
                </div>

                <Link to={`/profile/${id}`} className="profile-menu__links__element">
                    <FontAwesomeIcon icon={faUser} className="profile-menu__icon" /> Profile
                </Link>

                <Link to="/settings" className="profile-menu__links__element">
                    <FontAwesomeIcon icon={faGear} className="profile-menu__icon" /> Settings
                </Link>

                {canSeePanel && (
                    <Link to="/control-panel" className="profile-menu__links__element">
                        <FontAwesomeIcon icon={faUserShield} className="profile-menu__icon" /> Control panel
                    </Link>
                )}

                <div className="profile-menu__divider" />

                <button
                    type="button"
                    className="profile-menu__links__element profile-menu__links__element--danger"
                    onClick={handleLogout}
                >
                    <FontAwesomeIcon icon={faRightFromBracket} className="profile-menu__icon" /> Log out
                </button>
            </nav>
        </div>
    );
}