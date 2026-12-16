// Chạy: npm test (không cần MongoDB, model User được thay bằng mảng trong bộ nhớ)
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../src/model/User');

process.env.JWT_SECRET = 'test-secret';

const users = [];
User.exists = async q => users.some(u => u.username === q.username);
User.create = async data => { const u = new User(data); await u.validate(); users.push(u); return u; };
User.findOne = q => ({ select: async () => users.find(u => u.username === q.username) || null });

test('auth: đăng ký, đăng nhập và chặn trang admin', async () => {
    const app = express().use(express.json()).use('/api', require('../src/routes/index'));
    const server = app.listen(0);
    const call = async (method, path, body, token) => {
        const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
            method,
            headers: { 'content-type': 'application/json', authorization: token ? `Bearer ${token}` : '' },
            body: body && JSON.stringify(body)
        });
        return [res.status, await res.json()];
    };

    try {
        assert.equal((await call('POST', '/auth/register', { username: 'ab', password: '123456' }))[0], 400);
        assert.equal((await call('POST', '/auth/register', { username: { $ne: '' }, password: '123456' }))[0], 400);
        assert.equal((await call('POST', '/auth/register', { username: 'long', password: '123456', role: 'admin' }))[0], 201);
        assert.equal(users[0].role, 'user', 'không tự chọn được admin');
        assert.notEqual(users[0].password, '123456', 'mật khẩu đã hash');
        assert.equal((await call('POST', '/auth/register', { username: 'long', password: '654321' }))[0], 409);

        assert.equal((await call('POST', '/auth/login', { username: 'long', password: 'sai-mat-khau' }))[0], 401);
        const [status, body] = await call('POST', '/auth/login', { username: 'long', password: '123456' });
        assert.equal(status, 200);
        assert.equal(jwt.verify(body.token, 'test-secret').role, 'user');
        assert.equal(body.user.password, undefined);

        assert.equal((await call('GET', '/admin/exams'))[0], 401);
        assert.equal((await call('GET', '/admin/exams', null, body.token))[0], 403);
    } finally {
        server.close();
    }
});
