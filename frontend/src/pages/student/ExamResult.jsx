import { Link, useParams } from 'react-router-dom';
import useQuizData from './useQuizData';

export default function ExamResult() {
    const { id } = useParams();
    const { data: result, error, loading } = useQuizData('/results/' + id);

    return (
        <main className="admin-container">
            <div className="admin-header">
                <h1>Kết quả thi</h1>
                <Link className="btn-secondary" to="/history">Lịch sử thi</Link>
            </div>
            {loading && <p>Đang tải kết quả...</p>}
            {error && <p role="alert">{error}</p>}
            {result && (
                <>
                    <h2>{result.examTitle}</h2>
                    <p>{result.score}/10 điểm</p>
                    <p>Đúng {result.correctCount} · Sai {result.incorrectCount} · Bỏ trống {result.unansweredCount}</p>
                    {result.answers.map((answer, index) => (
                        <article className="question-card" key={answer.questionId}>
                            <h3>Câu {index + 1}. {answer.content}</h3>
                            {answer.options.map((option, optionIndex) => (
                                <p key={optionIndex}>
                                    {String.fromCharCode(65 + optionIndex)}. {option}
                                    {optionIndex === answer.selectedAnswer && ' (Bạn chọn)'}
                                    {optionIndex === answer.correctAnswer && (
                                        <strong className="correct-answer"> (Đáp án đúng)</strong>
                                    )}
                                </p>
                            ))}
                            {answer.selectedAnswer === null && <p>Bạn bỏ trống câu này.</p>}
                        </article>
                    ))}
                </>
            )}
        </main>
    );
}
