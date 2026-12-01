import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../useAuth';

// returns a function: true if there is a user, otherwise redirects the guest to the login
export function useRequireLogin() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    return () => {
        if (user) return true;
        navigate('/indexpage', { state: { openLogin: true, from: location.pathname } });
        return false;
    };
}