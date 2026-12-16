const express = require('express');
const router = express.Router();

const { verifyToken, isAdmin } = require('../middleware/auth');
const vocabController = require('../controllers/vocabController');

// Mọi API bên dưới đều phải đăng nhập
router.use(verifyToken);

// Ai đăng nhập cũng xem và học được
router.get('/', vocabController.getSets);
router.get('/:id', vocabController.getSet);
// Chỉ admin được tạo, sửa, xóa (isAdmin chạy trước controller)
router.post('/', isAdmin, vocabController.createSet);
router.put('/:id', isAdmin, vocabController.updateSet);
router.delete('/:id', isAdmin, vocabController.deleteSet);

module.exports = router;
