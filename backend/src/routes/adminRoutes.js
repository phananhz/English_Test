const express = require('express');
const router = express.Router();

const examController = require('../controllers/adminExamController');
const questionController = require('../controllers/questionController');


router.get('/exams', examController.getAllExams);
router.post('/exams', examController.createExam);
router.put('/exams/:id', examController.updateExam);
router.delete('/exams/:id', examController.deleteExam);


router.get('/questions', questionController.getAllQuestions);
router.post('/questions', questionController.createQuestion);
router.put('/questions/:id', questionController.updateQuestion);
router.delete('/questions/:id', questionController.deleteQuestion);

module.exports = router;