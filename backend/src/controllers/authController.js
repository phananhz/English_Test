const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../model/User');

const WRONG_LOGIN = 'Sai tên đăng nhập hoặc mật khẩu';

// Tên đăng nhập: 3-30 ký tự, chỉ gồm chữ, số, dấu _ và dấu .
// Kiểm tra typeof để chặn người gửi object (ví dụ { "$ne": "" }) thay cho chuỗi
const isValidUsername = (username) => {
    if (typeof username !== 'string') return false;
    return /^[a-zA-Z0-9_.]{3,30}$/.test(username.trim());
};

// Mật khẩu: 6-72 ký tự (bcrypt chỉ dùng 72 ký tự đầu)
const isValidPassword = (password) => {
    if (typeof password !== 'string') return false;
    return password.length >= 6 && password.length <= 72;
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { username, password } = req.body;

        // 1. Kiểm tra dữ liệu gửi lên
        if (!isValidUsername(username)) {
            return res.status(400).json({ message: 'Tên đăng nhập 3-30 ký tự, chỉ gồm chữ, số, dấu _ hoặc .' });
        }
        if (!isValidPassword(password)) {
            return res.status(400).json({ message: 'Mật khẩu từ 6 đến 72 ký tự' });
        }

        // 2. Kiểm tra tên đăng nhập đã có người dùng chưa
        const cleanUsername = username.trim();
        const existed = await User.exists({ username: cleanUsername });
        if (existed) {
            return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
        }

        // 3. Mã hóa mật khẩu rồi mới lưu, không bao giờ lưu mật khẩu gốc
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Lưu người dùng. role luôn là 'user', người dùng không tự chọn được 'admin'
        await User.create({ username: cleanUsername, password: hashedPassword, role: 'user' });

        return res.status(201).json({ message: 'Đăng ký thành công' });
    } catch (error) {
        // Mã 11000 = trùng giá trị unique (hai người đăng ký cùng tên cùng lúc)
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
        }
        return res.status(500).json({ message: error.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // 1. Dữ liệu sai định dạng thì báo chung một câu, không nói rõ sai chỗ nào
        if (!isValidUsername(username) || !isValidPassword(password)) {
            return res.status(401).json({ message: WRONG_LOGIN });
        }

        // 2. Tìm người dùng. Model ẩn password (select: false) nên phải lấy thêm '+password'
        const user = await User.findOne({ username: username.trim() }).select('+password');
        if (!user) {
            return res.status(401).json({ message: WRONG_LOGIN });
        }

        // 3. So sánh mật khẩu nhập vào với mật khẩu đã mã hóa
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: WRONG_LOGIN });
        }

        // 4. Tạo token chứa userId và role, hết hạn sau 1 ngày
        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // 5. Trả token và thông tin người dùng (không trả password)
        return res.status(200).json({
            token: token,
            user: { _id: user._id, username: user.username, role: user.role }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { register, login };
