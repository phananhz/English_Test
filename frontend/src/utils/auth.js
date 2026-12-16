// Lưu phiên đăng nhập trong localStorage; api.js đọc 'token' để gửi kèm request
export const getUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch {
        return null;
    }
};

export const saveLogin = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

// Trang đầu tiên sau khi đăng nhập, theo role
export const homeOf = user => (user?.role === 'admin' ? '/admin/exams' : '/student');
