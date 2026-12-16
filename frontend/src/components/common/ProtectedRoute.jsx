import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getUser, homeOf } from '../../utils/auth';

// Bọc các Route cần đăng nhập; role (tùy chọn) giới hạn admin hoặc user
export default function ProtectedRoute({ role }) {
    const user = getUser();
    const location = useLocation();

    if (!user || !localStorage.getItem('token')) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    if (role && user.role !== role) return <Navigate to={homeOf(user)} replace />;

    return <Outlet />;
}
