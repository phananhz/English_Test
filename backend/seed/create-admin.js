// Tạo tài khoản admin khi máy không có mongosh.
// Chạy trong thư mục backend: npm run seed:admin -- <username> <password>
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../src/model/User');

async function main() {
    // process.argv = ['node', 'create-admin.js', username, password]
    const username = process.argv[2];
    const password = process.argv[3];

    if (!username || !password || password.length < 6) {
        console.error('Cách dùng: npm run seed:admin -- <username> <mật khẩu từ 6 ký tự>');
        process.exitCode = 1;
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existed = await User.exists({ username });
        if (existed) {
            console.log(`Tài khoản ${username} đã có, không ghi đè.`);
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({ username, password: hashedPassword, role: 'admin' });
        console.log(`Đã tạo admin ${username}.`);
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

main();
