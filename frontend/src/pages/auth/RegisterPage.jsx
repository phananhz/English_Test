import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getUser, homeOf } from '../../utils/auth';

export default function RegisterPage() {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    // Đã đăng nhập rồi thì không cần đăng ký
    const user = getUser();
    if (user) {
        return <Navigate to={homeOf(user)} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault(); // chặn trình duyệt tải lại trang
        setError('');

        // Kiểm tra sơ bộ ở frontend; backend vẫn kiểm tra lại đầy đủ
        if (!username.trim() || !password) {
            setError('Vui lòng nhập tên đăng nhập và mật khẩu');
            return;
        }
        if (password !== confirm) {
            setError('Mật khẩu nhập lại không khớp');
            return;
        }

        setSending(true); // khóa nút để không bấm 2 lần
        try {
            await api.post('/auth/register', { username: username.trim(), password });

            // Đăng ký xong chuyển sang trang đăng nhập, kèm lời nhắn
            navigate('/login', { state: { message: 'Đăng ký thành công, mời bạn đăng nhập' } });
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
            setSending(false);
        }
    };

    return (
        <main className="admin-container">
            <form className="exam-form auth-form" onSubmit={handleSubmit}>
                <h1>Đăng ký</h1>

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
                        autoComplete="new-password"
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="confirm">Nhập lại mật khẩu</label>
                    <input
                        id="confirm"
                        type="password"
                        autoComplete="new-password"
                        maxLength={72}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn-primary" disabled={sending}>Đăng ký</button>

                <p>Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
            </form>
        </main>
    );
}
