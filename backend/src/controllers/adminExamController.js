
const Exam = require('../model/Exam');
const Question = require('../model/Question');

// GET
const getAllExams = async (req, res) => {
    try {
        const exams = await Exam.find();

        res.status(200).json(exams);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// POST
const createExam = async (req, res) => {
    try {
        const exam = new Exam({
            title: req.body.title,
            description: req.body.description
        });

        await exam.save();

        res.status(201).json({
            message: 'Add exam successfully',
            exam: exam
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// PUT
const updateExam = async (req, res) => {
    try {
        const id = req.params.id;

        const exam = await Exam.findByIdAndUpdate(
            id,
            {
                title: req.body.title,
                description: req.body.description
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            });
        }

        res.status(200).json({
            message: 'Update exam successfully',
            exam: exam
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE
const deleteExam = async (req, res) => {
    try {
        const id = req.params.id;

        const exam = await Exam.findById(id);

        if (!exam) {
            return res.status(404).json({
                message: 'Exam not found'
            });
        }

  
        await Question.deleteMany({ examId: id });

      
        await Exam.findByIdAndDelete(id);

        res.status(200).json({
            message: 'Delete exam successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAllExams,
    createExam,
    updateExam,
    deleteExam
};
