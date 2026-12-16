import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import useQuizData from './useQuizData';

export default function TakeExam() {
    const { id } = useParams();
    const { data: exam, error, loading } = useQuizData('/exams/' + id);

    return (
        <main className="admin-container">
            <Link className="btn-secondary" to="/student">Danh sách đề thi</Link>
            {loading && <p>Đang tải đề thi...</p>}
            {error && <p role="alert">{error}</p>}
            {exam && <h1>{exam.title}</h1>}
            {exam?.questions.length === 0 && <p>Đề thi chưa có câu hỏi.</p>}
            {exam?.questions.length > 0 && <ExamAttempt key={id} exam={exam} />}
        </main>
    );
}

function ExamAttempt({ exam }) {
    const navigate = useNavigate();
    const [index, setIndex] = useState(0);
    const [choices, setChoices] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const question = exam.questions[index];
    const remaining = exam.questions.length - Object.keys(choices).length;

    async function submit(event) {
        event.preventDefault();
        if (remaining > 0 && !window.confirm('Còn ' + remaining + ' câu chưa trả lời. Nộp bài?')) return;

        setSubmitting(true);
        setError('');
        try {
            const answers = Object.entries(choices).map(([questionId, selectedAnswer]) => ({
                questionId,
                selectedAnswer
            }));
            const { data } = await api.post('/results', { examId: exam._id, answers });
            navigate('/result/' + data._id, { replace: true });
        } catch (error) {
            setError(error.response?.data?.message || 'Không thể nộp bài.');
            setSubmitting(false);
        }
    }

    return (
        <form className="exam-form" onSubmit={submit}>
            <p>Đã trả lời {exam.questions.length - remaining}/{exam.questions.length} câu</p>
            <fieldset disabled={submitting}>
                <legend>Câu {index + 1}/{exam.questions.length}. {question.content}</legend>
                {question.options.map((option, optionIndex) => (
                    <label className="answer-radio" key={optionIndex}>
                        <input
                            type="radio"
                            name={question._id}
                            checked={choices[question._id] === optionIndex}
                            onChange={() => setChoices(current => ({
                                ...current,
                                [question._id]: optionIndex
                            }))}
                        />
                        {String.fromCharCode(65 + optionIndex)}. {option}
                    </label>
                ))}
            </fieldset>
            {error && <p className="error-message" role="alert">{error}</p>}
            <div className="form-actions">
                <button type="button" className="btn-secondary" disabled={index === 0 || submitting}
                    onClick={() => setIndex(index - 1)}>Câu trước</button>
                <button type="button" className="btn-secondary"
                    disabled={index === exam.questions.length - 1 || submitting}
                    onClick={() => setIndex(index + 1)}>Câu tiếp</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Đang nộp...' : 'Nộp bài'}
                </button>
            </div>
        </form>
    );
}