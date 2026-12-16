const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const quiz = require('../controllers/userQuizController');

const router = express.Router();

function requireStudent(req, res, next) {
    const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return res.status(401).json({ message: 'Cần phiên đăng nhập học viên.' });
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({ message: 'Máy chủ chưa cấu hình xác thực.' });
    }

    let user;
    try {
        user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return res.status(401).json({ message: 'Phiên học viên không hợp lệ hoặc đã hết hạn.' });
    }

    if (!mongoose.isObjectIdOrHexString(user?.userId)) {
        return res.status(401).json({ message: 'Phiên học viên không hợp lệ.' });
    }
    if (user.role !== 'user') {
        return res.status(403).json({ message: 'Chức năng này dành cho học viên.' });
    }
    req.user = user;
    next();
}

router.get('/exams', quiz.listExams);
router.get('/exams/:id', quiz.getExam);
router.post('/results', requireStudent, quiz.submitResult);
router.get('/results', requireStudent, quiz.listResults);
router.get('/results/:id', requireStudent, quiz.getResult);

module.exports = router;
