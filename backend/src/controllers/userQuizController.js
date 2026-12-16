const mongoose = require('mongoose');
const Exam = require('../model/Exam');
const Question = require('../model/Question');
const Result = require('../model/Result');

const isValidId = (id) => {
    return typeof id === 'string' && mongoose.isObjectIdOrHexString(id);
};

// GET /api/exams
const listExams = async (req, res, next) => {
    try {
        const exams = await Exam.find().sort({ title: 1, _id: 1 }).lean();

        // Đếm số câu hỏi theo từng đề trong một lần truy vấn.
        const counts = await Question.aggregate([
            { $group: { _id: '$examId', count: { $sum: 1 } } }
        ]);
        const countByExamId = {};
        for (const item of counts) {
            countByExamId[item._id.toString()] = item.count;
        }

        for (const exam of exams) {
            exam.questionCount = countByExamId[exam._id.toString()] ?? 0;
        }
        res.status(200).json(exams);
    } catch (error) {
        next(error);
    }
};

// GET /api/exams/:id
const getExam = async (req, res, next) => {
    try {
        const id = req.params.id;
        if (!isValidId(id)) {
            return res.status(400).json({ message: 'Mã đề thi không hợp lệ.' });
        }

        const exam = await Exam.findById(id).lean();
        if (!exam) {
            return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
        }

        const questions = await Question.find({ examId: id })
            .select('content options')
            .sort('_id')
            .lean();

        res.status(200).json({ ...exam, questions });
    } catch (error) {
        next(error);
    }
};

// POST /api/results
const submitResult = async (req, res, next) => {
    try {
        // 1. Kiểm tra đề và lấy câu hỏi từ MongoDB.
        const { examId, answers } = req.body ?? {};
        if (!isValidId(examId) || !Array.isArray(answers)) {
            return res.status(400).json({ message: 'Mã đề thi hoặc danh sách đáp án không hợp lệ.' });
        }

        const exam = await Exam.findById(examId).lean();
        if (!exam) {
            return res.status(404).json({ message: 'Không tìm thấy đề thi.' });
        }

        const questions = await Question.find({ examId }).sort('_id').lean();
        if (questions.length === 0) {
            return res.status(400).json({ message: 'Đề thi chưa có câu hỏi.' });
        }

        // 2. Lưu lựa chọn theo ID câu hỏi. undefined là chưa gửi, null là bỏ trống.
        const selectedByQuestionId = {};
        for (const question of questions) {
            selectedByQuestionId[question._id.toString()] = undefined;
        }

        for (const answer of answers) {
            const { questionId, selectedAnswer } = answer ?? {};
            if (!isValidId(questionId) || ![null, 0, 1, 2, 3].includes(selectedAnswer)) {
                return res.status(400).json({ message: 'Đáp án gửi lên không hợp lệ.' });
            }

            const id = questionId.toLowerCase();
            if (!Object.hasOwn(selectedByQuestionId, id) || selectedByQuestionId[id] !== undefined) {
                return res.status(400).json({ message: 'Có câu hỏi bị trùng hoặc không thuộc đề thi.' });
            }
            selectedByQuestionId[id] = selectedAnswer;
        }

        // 3. Chấm từng câu của đề, kể cả câu học viên bỏ trống.
        const gradedAnswers = [];
        let correctCount = 0;

        for (const question of questions) {
            const selectedAnswer = selectedByQuestionId[question._id.toString()] ?? null;
            const isCorrect = selectedAnswer === question.correctAnswer;
            if (isCorrect) {
                correctCount++;
            }

            gradedAnswers.push({
                questionId: question._id,
                content: question.content,
                options: question.options,
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                isCorrect
            });
        }

        // 4. Lưu điểm và nội dung tại thời điểm nộp để xem lại trong lịch sử.
        const totalQuestions = questions.length;
        const score = Math.round(correctCount * 1000 / totalQuestions) / 100;
        const result = await Result.create({
            userId: req.user.userId,
            examId: exam._id,
            examTitle: exam.title,
            answers: gradedAnswers,
            totalQuestions,
            correctCount,
            score
        });

        res.status(201).json({ _id: result._id });
    } catch (error) {
        next(error);
    }
};

// GET /api/results
const listResults = async (req, res, next) => {
    try {
        const results = await Result.find({ userId: req.user.userId })
            .select('examId examTitle totalQuestions correctCount score submittedAt')
            .sort({ submittedAt: -1, _id: -1 })
            .lean();

        res.status(200).json(results);
    } catch (error) {
        next(error);
    }
};

// GET /api/results/:id
const getResult = async (req, res, next) => {
    try {
        const id = req.params.id;
        if (!isValidId(id)) {
            return res.status(400).json({ message: 'Mã kết quả không hợp lệ.' });
        }

        const result = await Result.findOne({ _id: id, userId: req.user.userId }).lean();
        if (!result) {
            return res.status(404).json({ message: 'Không tìm thấy kết quả thi.' });
        }

        const unansweredCount = result.answers.filter(answer => answer.selectedAnswer === null).length;
        const incorrectCount = result.totalQuestions - result.correctCount - unansweredCount;
        res.status(200).json({ ...result, unansweredCount, incorrectCount });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listExams,
    getExam,
    submitResult,
    listResults,
    getResult
};