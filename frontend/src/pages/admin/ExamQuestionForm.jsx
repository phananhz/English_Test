
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function ExamQuestionForm() {
    const { id, questionId } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [content, setContent] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [correctAnswer, setCorrectAnswer] = useState(0);

    const isEdit = Boolean(questionId);

    useEffect(() => {
        const getData = async () => {
            try {
                const examRes = await api.get('/admin/exams');

                const currentExam = examRes.data.find(
                    item => item._id === id
                );

                setExam(currentExam);

                if (isEdit) {
                    const questionRes = await api.get('/admin/questions');

                    const question = questionRes.data.find(
                        item => item._id === questionId
                    );

                    if (!question) {
                        alert('Không tìm thấy câu hỏi!');
                        navigate(`/admin/exams/${id}/questions`);
                        return;
                    }

                    const questionExamId =
                        question.examId?._id || question.examId;

                    if (String(questionExamId) !== String(id)) {
                        alert('Câu hỏi không thuộc bài thi này!');
                        navigate(`/admin/exams/${id}/questions`);
                        return;
                    }

                    setContent(question.content);
                    setOptions(question.options);
                    setCorrectAnswer(question.correctAnswer);
                }
            } catch (error) {
                console.log(error);
                alert('Không thể tải dữ liệu!');
            }
        };

        getData();
    }, [id, questionId, isEdit, navigate]);

    const handleOptionChange = (index, value) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!content.trim() || options.some(option => !option.trim())) {
            alert('Vui lòng nhập đầy đủ câu hỏi và 4 đáp án!');
            return;
        }

        const data = {
            examId: id,
            content,
            options,
            correctAnswer: Number(correctAnswer)
        };

        try {
            if (isEdit) {
                await api.put(`/admin/questions/${questionId}`, data);
                alert('Cập nhật câu hỏi thành công!');
            } else {
                await api.post('/admin/questions', data);
                alert('Thêm câu hỏi thành công!');
            }

            navigate(`/admin/exams/${id}/questions`);
        } catch (error) {
            console.log(error);
            alert('Lưu câu hỏi thất bại!');
        }
    };

    if (!exam) {
        return <div className="admin-container">Đang tải...</div>;
    }

    return (
        <div className="admin-container">
            <h2>{isEdit ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}</h2>
            <p>Exam: {exam.title}</p>

            <form className="admin-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Nội dung câu hỏi</label>
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Nhập nội dung câu hỏi"
                        required
                    />
                </div>

                <h3>Các đáp án</h3>

                {options.map((option, index) => (
                    <div className="form-group" key={index}>
                        <label>
                            Đáp án {String.fromCharCode(65 + index)}
                        </label>

                        <input
                            type="text"
                            value={option}
                            onChange={e =>
                                handleOptionChange(index, e.target.value)
                            }
                            placeholder={`Nhập đáp án ${String.fromCharCode(65 + index)}`}
                            required
                        />

                        <label className="answer-radio">
                            <input
                                type="radio"
                                name="correctAnswer"
                                checked={correctAnswer === index}
                                onChange={() => setCorrectAnswer(index)}
                            />
                            Đây là đáp án đúng
                        </label>
                    </div>
                ))}

                <div className="form-actions">
                    <button type="submit" className="btn-primary">
                        {isEdit ? 'Cập nhật' : 'Thêm câu hỏi'}
                    </button>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() =>
                            navigate(`/admin/exams/${id}/questions`)
                        }
                    >
                        Hủy
                    </button>
                </div>
            </form>
        </div>
    );
}
