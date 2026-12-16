const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../model/User');

// Kiểm tra dữ liệu chung cho đăng ký và đăng nhập; trả về thông báo lỗi hoặc null
const checkInput = ({ username, password }) => {
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_.]{3,30}$/.test(username.trim())) {
        return 'Tên đăng nhập 3-30 ký tự, chỉ gồm chữ, số, dấu _ hoặc .';
    }
    // bcrypt chỉ dùng 72 byte đầu của mật khẩu
    if (typeof password !== 'string' || password.length < 6 || password.length > 72) {
        return 'Mật khẩu từ 6 đến 72 ký tự';
    }
    return null;
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const message = checkInput(req.body);
        if (message) return res.status(400).json({ message });

        const username = req.body.username.trim();
        if (await User.exists({ username })) {
            return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
        }

        // role luôn là user, không cho người dùng tự chọn admin
        await User.create({ username, password: await bcrypt.hash(req.body.password, 10), role: 'user' });

        res.status(201).json({ message: 'Đăng ký thành công' });
    } catch (error) {
        // Hai người đăng ký cùng tên cùng lúc: index unique chặn bản thứ hai
        if (error.code === 11000) return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
        res.status(500).json({ message: error.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        if (checkInput(req.body)) {
            return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });
        }

        const user = await User.findOne({ username: req.body.username.trim() }).select('+password');
        if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
            return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });
        }

        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(200).json({ token, user: { _id: user._id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { register, login };
