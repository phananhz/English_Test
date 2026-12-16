import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../../utils/auth';
import './Header.css';

export default function Header() {
    useLocation(); // vẽ lại khi đổi trang để cập nhật trạng thái đăng nhập
    const navigate = useNavigate();
    const user = getUser();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="app-header">
            <nav>
                <Link to="/">English Quiz</Link>
                {user?.role === 'admin' && <Link to="/admin/exams">Quản lý đề thi</Link>}
                {user?.role === 'user' && <Link to="/student">Đề thi</Link>}
                {user && <Link to="/vocab">Học từ vựng</Link>}
            </nav>

            {user ? (
                <div>
                    <span>{user.username}</span>
                    <button type="button" className="btn-secondary" onClick={handleLogout}>Đăng xuất</button>
                </div>
            ) : (
                <div>
                    <Link to="/login" className="btn-primary">Đăng nhập</Link>
                    <Link to="/register" className="btn-secondary">Đăng ký</Link>
                </div>
            )}
        </header>
    );
}
