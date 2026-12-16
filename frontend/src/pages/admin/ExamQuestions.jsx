
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function ExamQuestions() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);

    const getData = useCallback(async () => {
        try {
            const examRes = await api.get('/admin/exams');
            const questionRes = await api.get('/admin/questions');

            const currentExam = examRes.data.find(
                item => item._id === id
            );

            const examQuestions = questionRes.data.filter(question => {
                const questionExamId =
                    question.examId?._id || question.examId;

                return String(questionExamId) === String(id);
            });

            setExam(currentExam);
            setQuestions(examQuestions);
        } catch (error) {
            console.log(error);
            alert('Không thể tải dữ liệu!');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        getData();
    }, [getData]);

    const handleDelete = async (questionId) => {
        if (!window.confirm('Bạn có chắc muốn xóa câu hỏi này?')) {
            return;
        }

        try {
            await api.delete(`/admin/questions/${questionId}`);
            alert('Xóa câu hỏi thành công!');
            getData();
        } catch (error) {
            console.log(error);
            alert('Xóa câu hỏi thất bại!');
        }
    };

    if (loading) {
        return <div className="admin-container">Đang tải...</div>;
    }

    if (!exam) {
        return (
            <div className="admin-container">
                <h2>Không tìm thấy bài thi!</h2>
                <button onClick={() => navigate('/admin/exams')}>
                    Quay lại
                </button>
            </div>
        );
    }

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div>
                    <h2>{exam.title}</h2>
                    <p>{exam.description}</p>
                    <p>Tổng số câu hỏi: {questions.length}</p>
                </div>

                <button
                    className="btn-secondary"
                    onClick={() => navigate('/admin/exams')}
                >
                    Quay lại
                </button>
            </div>

            <div className="admin-header">
                <h3>Danh sách câu hỏi</h3>

                <button
                    className="btn-primary"
                    onClick={() =>
                        navigate(`/admin/exams/${id}/questions/add`)
                    }
                >
                    + Thêm câu hỏi
                </button>
            </div>

            {questions.length === 0 ? (
                <p>Exam này chưa có câu hỏi nào.</p>
            ) : (
                questions.map((question, index) => (
                    <div className="question-card" key={question._id}>
                        <h3>
                            Câu {index + 1}. {question.content}
                        </h3>

                        {question.options.map((option, optionIndex) => (
                            <p key={optionIndex}>
                                {String.fromCharCode(65 + optionIndex)}.{' '}
                                {option}
                                {question.correctAnswer === optionIndex && (
                                    <strong className="correct-answer">
                                        {' '} (Đáp án đúng)
                                    </strong>
                                )}
                            </p>
                        ))}

                        <div className="question-actions">
                            <button
                                className="btn-edit"
                                onClick={() =>
                                    navigate(
                                        `/admin/exams/${id}/questions/edit/${question._id}`
                                    )
                                }
                            >
                                Sửa
                            </button>

                            <button
                                className="btn-delete"
                                onClick={() => handleDelete(question._id)}
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}
