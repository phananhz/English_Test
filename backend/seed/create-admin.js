// Tạo tài khoản admin mẫu khi máy không có mongosh.
// Chạy trong thư mục backend: npm run seed:admin -- <username> <password>
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../src/model/User');

const [username, password] = process.argv.slice(2);

(async () => {
    if (!username || !password || password.length < 6) {
        throw new Error('Cách dùng: npm run seed:admin -- <username> <mật khẩu từ 6 ký tự>');
    }
    await mongoose.connect(process.env.MONGO_URI);
    if (await User.exists({ username })) {
        console.log(`Tài khoản ${username} đã có, không ghi đè.`);
    } else {
        await User.create({ username, password: await bcrypt.hash(password, 10), role: 'admin' });
        console.log(`Đã tạo admin ${username}.`);
    }
})()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
