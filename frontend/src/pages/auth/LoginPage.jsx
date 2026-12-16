import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getUser, homeOf, saveLogin } from '../../utils/auth';

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    // Đã đăng nhập rồi thì không cần vào trang này
    const user = getUser();
    if (user) {
        return <Navigate to={homeOf(user)} replace />;
    }

    // Thông báo do trang đăng ký gửi sang (nếu có)
    const message = location.state ? location.state.message : '';

    const handleSubmit = async (e) => {
        e.preventDefault(); // chặn trình duyệt tải lại trang
        setError('');

        if (!username.trim() || !password) {
            setError('Vui lòng nhập tên đăng nhập và mật khẩu');
            return;
        }

        setSending(true); // khóa nút để không bấm 2 lần
        try {
            const response = await api.post('/auth/login', { username: username.trim(), password });
            saveLogin(response.data);

            const loggedInUser = response.data.user;
            const from = location.state?.from;
            const destination = loggedInUser.role === 'admin'
                ? homeOf(loggedInUser)
                : from || homeOf(loggedInUser);
            navigate(destination, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
            setSending(false);
        }
    };

    return (
        <main className="admin-container">
            <form className="exam-form auth-form" onSubmit={handleSubmit}>
                <h1>Đăng nhập</h1>

                {message && <p role="status">{message}</p>}
                {error && <p className="error-message" role="alert">{error}</p>}

                <div className="form-group">
                    <label htmlFor="username">Tên đăng nhập</label>
                    <input
                        id="username"
                        autoComplete="username"
                        maxLength={30}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="password">Mật khẩu</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn-primary" disabled={sending}>Đăng nhập</button>

                <p>Chưa có tài khoản? <Link to="/register">Đăng ký</Link></p>
            </form>
        </main>
    );
}
