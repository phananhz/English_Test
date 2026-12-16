const express = require('express');
const router = express.Router();
const Exam = require('../model/Exam')

const checkExam = async(req, res, next) => {
    try {
        const title1 = req.body.title;

        const exam = await Exam.findOne({
            title: title1
        });

        if (exam) {
            return res.status(400).json({
                message: "Exam title exist"
            });
        }

        next();
        
    } catch (error) {
        res.status(500).json({
            message: error
        });
    }
};

const examController = require('../controllers/adminExamController');
const questionController = require('../controllers/questionController');


router.get('/exams', examController.getAllExams);
router.post('/exams',checkExam, examController.createExam);
router.put('/exams/:id', examController.updateExam);
router.delete('/exams/:id', examController.deleteExam);


router.get('/questions', questionController.getAllQuestions);
router.post('/questions', questionController.createQuestion);
router.put('/questions/:id', questionController.updateQuestion);
router.delete('/questions/:id', questionController.deleteQuestion);

module.exports = router;