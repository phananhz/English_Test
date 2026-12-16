const express = require('express');
const router = express.Router();

const { verifyToken, isAdmin } = require('../middleware/auth');
const vocabController = require('../controllers/vocabController');

// Người đã đăng nhập được học; chỉ admin được tạo, sửa, xóa học phần
router.use(verifyToken);

router.get('/', vocabController.getSets);
router.get('/:id', vocabController.getSet);
router.post('/', isAdmin, vocabController.createSet);
router.put('/:id', isAdmin, vocabController.updateSet);
router.delete('/:id', isAdmin, vocabController.deleteSet);

module.exports = router;
