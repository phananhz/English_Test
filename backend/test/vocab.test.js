// Chạy: npm test (không cần MongoDB, model được thay bằng mảng trong bộ nhớ)
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const VocabSet = require('../src/model/VocabSet');

process.env.JWT_SECRET = 'test-secret';

let store = [];
const sameId = (a, b) => String(a) === String(b);
VocabSet.find = q => ({ sort: () => ({ lean: async () => store.filter(s => sameId(s.userId, q.userId)).map(s => s.toObject()) }) });
VocabSet.findOne = async q => store.find(s => sameId(s._id, q._id) && sameId(s.userId, q.userId)) || null;
VocabSet.create = async data => { const s = new VocabSet(data); await s.validate(); store.push(s); return s; };
VocabSet.prototype.save = async function () { await this.validate(); return this; };
VocabSet.prototype.deleteOne = async function () { store = store.filter(s => s !== this); };

test('vocab sets: chỉ chủ sở hữu được xem, sửa, xóa', async () => {
    const app = express().use(express.json()).use('/api', require('../src/routes/index'));
    const server = app.listen(0);
    const base = `http://localhost:${server.address().port}/api/vocab-sets`;
    const token = userId => `Bearer ${jwt.sign({ userId, role: 'user' }, 'test-secret')}`;
    const call = async (method, path, auth, body) => {
        const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', authorization: auth || '' }, body: body && JSON.stringify(body) });
        return [res.status, await res.json()];
    };
    const a = String(new mongoose.Types.ObjectId());
    const b = String(new mongoose.Types.ObjectId());
    const cards = [{ term: 'cat', definition: 'con mèo' }, { term: 'dog', definition: 'con chó' }];

    try {
        assert.equal((await call('GET', '/'))[0], 401);

        const [created, body] = await call('POST', '/', token(a), { title: 'Animals', cards, userId: b });
        assert.equal(created, 201);
        assert.equal(String(body.set.userId), a, 'userId lấy từ JWT, không lấy từ body');
        const id = body.set._id;

        assert.equal((await call('POST', '/', token(a), { title: 'x', cards: [cards[0]] }))[0], 400);
        assert.equal((await call('GET', '/', token(a)))[1][0].cardCount, 2);
        assert.equal((await call('GET', `/${id}`, token(b)))[0], 404);
        assert.equal((await call('PUT', `/${id}`, token(b), { title: 'hack', cards }))[0], 404);
        assert.equal((await call('PUT', `/${id}`, token(a), { title: 'New' }))[0], 400, 'PUT thiếu cards');
        assert.equal((await call('DELETE', `/${id}`, token(b)))[0], 404);
        assert.equal((await call('DELETE', `/${id}`, token(a)))[0], 200);
        assert.equal((await call('GET', '/not-an-id', token(a)))[0], 404);
    } finally {
        server.close();
    }
});
