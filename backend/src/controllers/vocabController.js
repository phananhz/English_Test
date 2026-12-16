const mongoose = require('mongoose');
const VocabSet = require('../model/VocabSet');

// Lỗi do dữ liệu sai (thiếu tên, quá 20 thẻ...) trả 400, lỗi khác trả 500
const handleError = (res, error) => {
    if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: error.message });
};

// Tìm học phần theo id. id sai định dạng thì trả null (coi như không tìm thấy)
const findSetById = async (id) => {
    if (!mongoose.isValidObjectId(id)) return null;
    return VocabSet.findById(id);
};

// GET /api/vocab-sets: danh sách học phần, chỉ gửi số thẻ chứ không gửi cả thẻ
const getSets = async (req, res) => {
    try {
        const sets = await VocabSet.find().sort({ updatedAt: -1 }).lean();

        const result = sets.map(set => ({
            _id: set._id,
            title: set.title,
            description: set.description,
            cardCount: set.cards.length,
            createdAt: set.createdAt,
            updatedAt: set.updatedAt
        }));

        return res.status(200).json(result);
    } catch (error) {
        return handleError(res, error);
    }
};

// GET /api/vocab-sets/:id: một học phần kèm toàn bộ thẻ
const getSet = async (req, res) => {
    try {
        const set = await findSetById(req.params.id);
        if (!set) {
            return res.status(404).json({ message: 'Vocab set not found' });
        }

        return res.status(200).json(set);
    } catch (error) {
        return handleError(res, error);
    }
};

// POST /api/vocab-sets (chỉ admin)
const createSet = async (req, res) => {
    try {
        // Chỉ lấy 3 trường cần thiết, bỏ qua mọi trường lạ trong body
        const set = await VocabSet.create({
            title: req.body.title,
            description: req.body.description,
            cards: req.body.cards
        });

        return res.status(201).json({ message: 'Add vocab set successfully', set });
    } catch (error) {
        return handleError(res, error);
    }
};

// PUT /api/vocab-sets/:id (chỉ admin)
const updateSet = async (req, res) => {
    try {
        const set = await findSetById(req.params.id);
        if (!set) {
            return res.status(404).json({ message: 'Vocab set not found' });
        }

        set.title = req.body.title;
        set.description = req.body.description;
        set.cards = req.body.cards;

        // save() chạy lại kiểm tra của model (2-20 thẻ, độ dài chữ...)
        await set.save();

        return res.status(200).json({ message: 'Update vocab set successfully', set });
    } catch (error) {
        return handleError(res, error);
    }
};

// DELETE /api/vocab-sets/:id (chỉ admin)
const deleteSet = async (req, res) => {
    try {
        const set = await findSetById(req.params.id);
        if (!set) {
            return res.status(404).json({ message: 'Vocab set not found' });
        }

        await set.deleteOne();

        return res.status(200).json({ message: 'Delete vocab set successfully' });
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = { getSets, getSet, createSet, updateSet, deleteSet };
