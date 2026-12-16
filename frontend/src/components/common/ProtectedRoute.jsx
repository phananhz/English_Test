import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getUser, homeOf } from '../../utils/auth';

// Bọc các trang cần đăng nhập trong AppRoutes.
// role="admin" hoặc role="user": chỉ role đó được vào. Không truyền role: ai đăng nhập cũng vào được.
export default function ProtectedRoute({ role }) {
    const user = getUser();
    const token = localStorage.getItem('token');
    const location = useLocation();

    // Chưa đăng nhập: về /login, nhớ trang đang muốn vào để đăng nhập xong quay lại
    if (!user || !token) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    // Sai role: về trang chính của role mình
    if (role && user.role !== role) {
        return <Navigate to={homeOf(user)} replace />;
    }

    // Hợp lệ: hiện trang con (Outlet)
    return <Outlet />;
}
