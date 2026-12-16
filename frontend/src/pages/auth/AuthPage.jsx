import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getUser, homeOf, saveLogin } from '../../utils/auth';

// Dùng chung cho /login và /register
export default function AuthPage({ isRegister = false }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    const user = getUser();
    if (user) return <Navigate to={homeOf(user)} replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password) return setError('Vui lòng nhập tên đăng nhập và mật khẩu');
        if (isRegister && password !== confirm) return setError('Mật khẩu nhập lại không khớp');

        setSending(true);
        try {
            if (isRegister) {
                await api.post('/auth/register', { username: username.trim(), password });
                navigate('/login', { state: { message: 'Đăng ký thành công, mời bạn đăng nhập' } });
            } else {
                const { data } = await api.post('/auth/login', { username: username.trim(), password });
                saveLogin(data);
                navigate(location.state?.from || homeOf(data.user), { replace: true });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
            setSending(false);
        }
    };

    return (
        <main className="admin-container">
            <form className="exam-form auth-form" onSubmit={handleSubmit}>
                <h1>{isRegister ? 'Đăng ký' : 'Đăng nhập'}</h1>

                {location.state?.message && <p role="status">{location.state.message}</p>}
                {error && <p className="error-message" role="alert">{error}</p>}

                <div className="form-group">
                    <label htmlFor="username">Tên đăng nhập</label>
                    <input id="username" autoComplete="username" maxLength={30} value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>

                <div className="form-group">
                    <label htmlFor="password">Mật khẩu</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                {isRegister && (
                    <div className="form-group">
                        <label htmlFor="confirm">Nhập lại mật khẩu</label>
                        <input id="confirm" type="password" autoComplete="new-password" maxLength={72} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                    </div>
                )}

                <button type="submit" className="btn-primary" disabled={sending}>
                    {isRegister ? 'Đăng ký' : 'Đăng nhập'}
                </button>

                <p>
                    {isRegister
                        ? <>Đã có tài khoản? <Link to="/login">Đăng nhập</Link></>
                        : <>Chưa có tài khoản? <Link to="/register">Đăng ký</Link></>}
                </p>
            </form>
        </main>
    );
}
