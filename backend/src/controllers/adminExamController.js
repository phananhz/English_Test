
const Exam = require('../model/Exam');
const Question = require('../model/Question');

// GET
const getAllExams = async (req, res) => {
    try {
        const Exams = await Exam.find();
        res.status(200).json(Exams);
    } catch (error) {
        res.status(500).json({ message: error })
    }
}



// POST
const createExam = async (req, res) => {
    try {
        const exam = new Exam({
            title: req.body.title,
            description: req.body.description
        });
        await Exam.insertOne({
            "title": req.body.title,
            "description": req.body.description
        });
        res.status(201).json({
            message: "Add exam successfully",
            exam: exam
        })
    } catch (error) {
        res.status(500).json({
            message: error
        })
    }
}


// PUT
const updateExam = async (req, res) => {
    try {
        const id = req.params.id;
        const exam = await Exam.find({
            "_id": id
        })
        if (exam < 0) {
            res.status(404).json({ message: 'Exam not found' })
        }
        else {
            await Exam.updateOne(
                { "_id": id },
                {
                    $set: {
                        "title": req.body.title,
                        "description": req.body.description
                    }
                }
            )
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
}


// DELETE
const deleteExam = async (req, res) => {
    try {
        const id = req.params.id;
        const exam = await Exam.find({
            "_id": id
        })
        if (exam < 0) {
            res.status(404).json({ message: 'Exam not found' })
        }
        else {
            await Exam.deleteOne(
                {"_id": id} 
            )
        }
        res.status(200).json({
            message: 'Delete succesfully',
            exam: exam
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}


module.exports = {
    getAllExams,
    createExam,
    updateExam,
    deleteExam
};
