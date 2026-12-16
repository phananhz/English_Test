// Lưu phiên đăng nhập trong localStorage của trình duyệt.
// services/api.js đọc 'token' để tự gửi kèm mỗi request.

// Lấy người dùng đang đăng nhập, chưa đăng nhập thì trả null
export function getUser() {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch (error) {
        return null; // dữ liệu trong localStorage bị hỏng
    }
}

// Gọi sau khi đăng nhập thành công
export function saveLogin(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
}

export function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Trang chuyển tới sau khi đăng nhập: admin vào trang quản lý, user vào danh sách đề
export function homeOf(user) {
    if (user && user.role === 'admin') return '/admin/exams';
    return '/student';
}
