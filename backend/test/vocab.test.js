// Chạy: npm test (không cần MongoDB, model được thay bằng mảng trong bộ nhớ)
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const VocabSet = require('../src/model/VocabSet');

process.env.JWT_SECRET = 'test-secret';

let store = [];
VocabSet.find = () => ({ sort: () => ({ lean: async () => store.map(s => s.toObject()) }) });
VocabSet.findById = async id => store.find(s => String(s._id) === String(id)) || null;
VocabSet.create = async data => { const s = new VocabSet(data); await s.validate(); store.push(s); return s; };
VocabSet.prototype.save = async function () { await this.validate(); return this; };
VocabSet.prototype.deleteOne = async function () { store = store.filter(s => s !== this); };

test('vocab sets: user chỉ học, admin mới được tạo, sửa, xóa', async () => {
    const app = express().use(express.json()).use('/api', require('../src/routes/index'));
    const server = app.listen(0);
    const base = `http://localhost:${server.address().port}/api/vocab-sets`;
    const token = role => `Bearer ${jwt.sign({ userId: String(new mongoose.Types.ObjectId()), role }, 'test-secret')}`;
    const call = async (method, path, auth, body) => {
        const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', authorization: auth || '' }, body: body && JSON.stringify(body) });
        return [res.status, await res.json()];
    };
    const admin = token('admin');
    const user = token('user');
    const cards = [{ term: 'cat', definition: 'con mèo' }, { term: 'dog', definition: 'con chó' }];

    try {
        assert.equal((await call('GET', '/'))[0], 401);
        assert.equal((await call('POST', '/', user, { title: 'x', cards }))[0], 403);

        const [created, body] = await call('POST', '/', admin, { title: 'Animals', cards });
        assert.equal(created, 201);
        const id = body.set._id;

        assert.equal((await call('POST', '/', admin, { title: 'x', cards: [cards[0]] }))[0], 400);
        const tooMany = Array.from({ length: 21 }, (_, i) => ({ term: `t${i}`, definition: `d${i}` }));
        assert.equal((await call('POST', '/', admin, { title: 'x', cards: tooMany }))[0], 400, 'tối đa 20 thẻ');
        assert.equal((await call('GET', '/', user))[1][0].cardCount, 2);
        assert.equal((await call('GET', `/${id}`, user))[0], 200);
        assert.equal((await call('PUT', `/${id}`, user, { title: 'hack', cards }))[0], 403);
        assert.equal((await call('PUT', `/${id}`, admin, { title: 'New' }))[0], 400, 'PUT thiếu cards');
        assert.equal((await call('DELETE', `/${id}`, user))[0], 403);
        assert.equal((await call('DELETE', `/${id}`, admin))[0], 200);
        assert.equal((await call('GET', '/not-an-id', user))[0], 404);
    } finally {
        server.close();
    }
});
