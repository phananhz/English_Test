const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middleware/auth');
const vocabController = require('../controllers/vocabController');

// Mỗi người dùng chỉ thấy và sửa học phần của mình
router.use(verifyToken);

router.get('/', vocabController.getMySets);
router.get('/:id', vocabController.getSet);
router.post('/', vocabController.createSet);
router.put('/:id', vocabController.updateSet);
router.delete('/:id', vocabController.deleteSet);

module.exports = router;
