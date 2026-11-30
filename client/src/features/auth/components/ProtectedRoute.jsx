import { Navigate } from 'react-router-dom';
import { useAuth } from '../useAuth';

export default function ProtectedRoute({ roles, children }) {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (!user) return <Navigate to="/indexpage" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/home" replace />;

    return children;
}