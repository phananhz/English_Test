import { Link } from 'react-router-dom';
import useQuizData from './useQuizData';

export default function ExamHistory() {
    const { data: results, error, loading } = useQuizData('/results');

    return (
        <main className="admin-container">
            <div className="admin-header">
                <h1>Lịch sử thi</h1>
                <Link className="btn-secondary" to="/student">Danh sách đề thi</Link>
            </div>
            {loading && <p>Đang tải lịch sử...</p>}
            {error && <p role="alert">{error}</p>}
            {results?.length === 0 && <p>Bạn chưa nộp bài thi nào.</p>}
            {results?.map(result => (
                <article className="question-card" key={result._id}>
                    <h2>{result.examTitle}</h2>
                    <p>{new Date(result.submittedAt).toLocaleString('vi-VN')}</p>
                    <p>Đúng {result.correctCount}/{result.totalQuestions} câu · {result.score}/10 điểm</p>
                    <Link to={'/result/' + result._id}>Xem chi tiết</Link>
                </article>
            ))}
        </main>
    );
}