const jwt = require('jsonwebtoken');

// Đọc JWT từ header "Authorization: Bearer <token>", gắn req.user = { userId, role }
const verifyToken = (req, res, next) => {
    const [type, token] = (req.headers.authorization || '').split(' ');

    if (type !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Missing token' });
    }

    try {
        const { userId, role } = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { userId, role };
        next();
    } catch {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// Dùng sau verifyToken
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin only' });
    }
    next();
};

module.exports = { verifyToken, isAdmin };
