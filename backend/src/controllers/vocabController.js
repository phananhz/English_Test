const mongoose = require('mongoose');
const VocabSet = require('../model/VocabSet');

// Chỉ nhận các trường được phép từ body
const pickFields = body => ({
    title: body.title,
    description: body.description,
    cards: body.cards
});

// id sai định dạng coi như không tìm thấy
const findSet = req => mongoose.isValidObjectId(req.params.id)
    ? VocabSet.findById(req.params.id)
    : null;

const sendError = (res, error) => res
    .status(error.name === 'ValidationError' ? 400 : 500)
    .json({ message: error.message });

const notFound = res => res.status(404).json({ message: 'Vocab set not found' });

// GET /api/vocab-sets
const getSets = async (req, res) => {
    try {
        const sets = await VocabSet.find()
            .sort({ updatedAt: -1 })
            .lean();

        res.status(200).json(sets.map(({ cards, ...set }) => ({ ...set, cardCount: cards.length })));
    } catch (error) {
        sendError(res, error);
    }
};

// GET /api/vocab-sets/:id
const getSet = async (req, res) => {
    try {
        const set = await findSet(req);
        if (!set) return notFound(res);

        res.status(200).json(set);
    } catch (error) {
        sendError(res, error);
    }
};

// POST /api/vocab-sets (admin)
const createSet = async (req, res) => {
    try {
        const set = await VocabSet.create(pickFields(req.body));

        res.status(201).json({ message: 'Add vocab set successfully', set });
    } catch (error) {
        sendError(res, error);
    }
};

// PUT /api/vocab-sets/:id (admin)
const updateSet = async (req, res) => {
    try {
        const set = await findSet(req);
        if (!set) return notFound(res);

        Object.assign(set, pickFields(req.body));
        await set.save();

        res.status(200).json({ message: 'Update vocab set successfully', set });
    } catch (error) {
        sendError(res, error);
    }
};

// DELETE /api/vocab-sets/:id (admin)
const deleteSet = async (req, res) => {
    try {
        const set = await findSet(req);
        if (!set) return notFound(res);

        await set.deleteOne();

        res.status(200).json({ message: 'Delete vocab set successfully' });
    } catch (error) {
        sendError(res, error);
    }
};

module.exports = { getSets, getSet, createSet, updateSet, deleteSet };
