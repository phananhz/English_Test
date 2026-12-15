
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function QuestionForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const isEdit = Boolean(id);

    const [exams, setExams] = useState([]);
    const [examId, setExamId] = useState('');
    const [content, setContent] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [correctAnswer, setCorrectAnswer] = useState('0');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const getData = async () => {
            try {
                // Lấy danh sách đề thi
                const examResponse = await api.get('/admin/exams');
                setExams(examResponse.data);

                // Nếu là trang sửa, lấy câu hỏi cần sửa
                if (isEdit) {
                    const questionResponse = await api.get('/admin/questions');

                    const question = questionResponse.data.find(
                        item => item._id === id
                    );

                    if (!question) {
                        setError('Question not found');
                        return;
                    }

                    setExamId(
                        typeof question.examId === 'object'
                            ? question.examId._id
                            : question.examId
                    );

                    setContent(question.content);
                    setOptions(question.options);
                    setCorrectAnswer(String(question.correctAnswer));
                }
            } catch (error) {
                setError(
                    error.response?.data?.message || 'Cannot load data'
                );
            } finally {
                setLoading(false);
            }
        };

        getData();
    }, [id, isEdit]);

    const handleOptionChange = (index, value) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!examId || !content.trim()) {
            setError('Please select an exam and enter question content');
            return;
        }

        if (options.some(option => !option.trim())) {
            setError('Please enter all 4 answers');
            return;
        }

        const questionData = {
            examId,
            content: content.trim(),
            options,
            correctAnswer: Number(correctAnswer)
        };

        try {
            if (isEdit) {
                await api.put(`/admin/questions/${id}`, questionData);
                alert('Update question successfully');
            } else {
                await api.post('/admin/questions', questionData);
                alert('Add question successfully');
            }

            navigate('/admin/questions');
        } catch (error) {
            setError(
                error.response?.data?.message || 'Save question failed'
            );
        }
    };

    if (loading) {
        return <div className="admin-container">Loading...</div>;
    }

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div>
                    <h1>{isEdit ? 'Edit Question' : 'Add Question'}</h1>
                    <p>Enter question and answer information</p>
                </div>

                <Link to="/admin/questions" className="btn-secondary">
                    Back
                </Link>
            </div>

            <form className="exam-form" onSubmit={handleSubmit}>
                {error && <p className="error-message">{error}</p>}

                <div className="form-group">
                    <label>Select Exam</label>

                    <select
                        value={examId}
                        onChange={(e) => setExamId(e.target.value)}
                    >
                        <option value="">-- Select Exam --</option>

                        {exams.map(exam => (
                            <option key={exam._id} value={exam._id}>
                                {exam.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Question Content</label>

                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Enter question content"
                        rows="3"
                    />
                </div>

                {options.map((option, index) => (
                    <div className="form-group" key={index}>
                        <label>Answer {index + 1}</label>

                        <input
                            type="text"
                            value={option}
                            onChange={(e) =>
                                handleOptionChange(index, e.target.value)
                            }
                            placeholder={`Enter answer ${index + 1}`}
                        />
                    </div>
                ))}

                <div className="form-group">
                    <label>Correct Answer</label>

                    <select
                        value={correctAnswer}
                        onChange={(e) => setCorrectAnswer(e.target.value)}
                    >
                        <option value="0">Answer 1</option>
                        <option value="1">Answer 2</option>
                        <option value="2">Answer 3</option>
                        <option value="3">Answer 4</option>
                    </select>
                </div>

                <button type="submit" className="btn-primary">
                    {isEdit ? 'Update Question' : 'Create Question'}
                </button>
            </form>
        </div>
    );
}
