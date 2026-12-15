
const Question = require('../model/Question');
const Exam = require('../model/Exam');

// GET
const getAllQuestions = async (req, res) => {
    try {
        const questions = await Question.find()
            .populate('examId', 'title');

        res.status(200).json(questions);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// POST
const createQuestion = async (req, res) => {
    try {
        const { examId, content, options, correctAnswer } = req.body;

        const exam = await Exam.findById(examId);

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            });
        }

        const question = new Question({
            examId,
            content,
            options,
            correctAnswer
        });

        await question.save();

        res.status(201).json({
            message: 'Add question successfully',
            question
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// PUT
const updateQuestion = async (req, res) => {
    try {
        const id = req.params.id;
        const { examId, content, options, correctAnswer } = req.body;

        // Kiểm tra câu hỏi tồn tại
        const oldQuestion = await Question.findById(id);

        if (!oldQuestion) {
            return res.status(404).json({
                message: 'Question not found'
            });
        }

   
        const exam = await Exam.findById(examId);

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            });
        }

        const question = await Question.findByIdAndUpdate(
            id,
            {
                examId,
                content,
                options,
                correctAnswer
            },
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: 'Update question successfully',
            question
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE
const deleteQuestion = async (req, res) => {
    try {
        const id = req.params.id;

        const question = await Question.findByIdAndDelete(id);

        if (!question) {
            return res.status(404).json({
                message: 'Question not found'
            });
        }

        res.status(200).json({
            message: 'Delete question successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAllQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion
};
