const jwt = require('jsonwebtoken');

// Middleware 1: kiểm tra người dùng đã đăng nhập chưa.
// Frontend gửi token trong header: Authorization: Bearer <token>
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Không có header hoặc header không bắt đầu bằng "Bearer " => chưa đăng nhập
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Missing token' });
    }

    // "Bearer abc.def.ghi" => lấy phần sau dấu cách: "abc.def.ghi"
    const token = authHeader.split(' ')[1];

    try {
        // jwt.verify báo lỗi nếu token sai chữ ký hoặc đã hết hạn
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Gắn thông tin người dùng vào req để các hàm phía sau dùng
        req.user = { userId: decoded.userId, role: decoded.role };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// Middleware 2: chỉ cho admin đi tiếp. Phải đặt sau verifyToken (cần req.user).
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin only' });
    }
    next();
};

module.exports = { verifyToken, isAdmin };
