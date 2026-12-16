import { Link } from 'react-router-dom';
import useQuizData from './useQuizData';

export default function StudentExams() {
    const { data: exams, error, loading } = useQuizData('/exams');

    return (
        <main className="admin-container">
            <div className="admin-header">
                <h1>Đề thi tiếng Anh</h1>
                <Link className="btn-secondary" to="/history">Lịch sử thi</Link>
            </div>

            {loading && <p>Đang tải đề thi...</p>}
            {error && <p role="alert">{error}</p>}
            {exams?.length === 0 && <p>Chưa có đề thi.</p>}
            {exams?.map(exam => (
                <article className="question-card" key={exam._id}>
                    <h2>{exam.title}</h2>
                    {exam.description && <p>{exam.description}</p>}
                    <p>{exam.questionCount} câu hỏi</p>
                    {exam.questionCount > 0 && (
                        <Link className="btn-primary" to={'/exam/' + exam._id}>Làm bài</Link>
                    )}
                </article>
            ))}
        </main>
    );
}