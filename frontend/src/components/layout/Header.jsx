import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../../utils/auth';
import './Header.css';

// Thanh đầu trang: hiện link theo role và nút đăng xuất
export default function Header() {
    // Gọi useLocation để Header vẽ lại mỗi khi đổi trang,
    // nhờ vậy đăng nhập / đăng xuất xong thì thanh đầu trang cập nhật theo
    useLocation();
    const navigate = useNavigate();
    const user = getUser();
    const isAdmin = user && user.role === 'admin';
    const isStudent = user && user.role === 'user';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="app-header">
            <nav>
                <Link to="/">English Quiz</Link>
                {isAdmin && <Link to="/admin/exams">Quản lý đề thi</Link>}
                {isStudent && <Link to="/student">Đề thi</Link>}
                {isAdmin && <Link to="/vocab">Quản lý từ vựng</Link>}
                {isStudent && <Link to="/vocab">Học từ vựng</Link>}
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
