import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useQuizData from '../student/useQuizData';
import shuffle from '../../utils/shuffle';
import '../../styles/vocab.css';

// Mỗi câu: 1 thuật ngữ, tối đa 4 định nghĩa (1 đúng, còn lại lấy từ thẻ khác)
const makeQuestions = (cards) => {
    const definitions = [...new Set(cards.map(card => card.definition))];

    return shuffle(cards).map(card => ({
        term: card.term,
        answer: card.definition,
        options: shuffle([
            card.definition,
            ...shuffle(definitions.filter(d => d !== card.definition)).slice(0, 3)
        ])
    }));
};

export default function VocabQuiz() {
    const { id } = useParams();
    const { data: set, error } = useQuizData(`/vocab-sets/${id}`);

    const [questions, setQuestions] = useState([]);
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState(null);
    const [wrong, setWrong] = useState([]);

    const start = (cards) => {
        setQuestions(makeQuestions(cards));
        setIndex(0);
        setPicked(null);
        setWrong([]);
    };

    useEffect(() => {
        if (set) start(set.cards);
    }, [set]);

    const pick = (option) => {
        if (picked !== null) return;
        setPicked(option);
        if (option !== questions[index].answer) setWrong([...wrong, questions[index]]);
    };

    const next = () => {
        setIndex(index + 1);
        setPicked(null);
    };

    if (error) return <div className="vocab-container"><p className="error-message" role="alert">{error}</p></div>;
    if (!set || questions.length === 0) return <div className="vocab-container">Đang tải...</div>;

    const question = questions[index];

    return (
        <div className="vocab-container">
            <div className="vocab-header">
                <h1>Kiểm tra: {set.title}</h1>
                <Link to="/vocab" className="btn-secondary">Quay lại</Link>
            </div>

            {question ? (
                <div className="vocab-card">
                    <p className="vocab-muted">Câu {index + 1} / {questions.length}</p>
                    <h2>{question.term}</h2>

                    <div className="quiz-options">
                        {question.options.map(option => {
                            const state = picked === null ? ''
                                : option === question.answer ? ' correct'
                                    : option === picked ? ' wrong' : '';
                            return (
                                <button
                                    type="button"
                                    key={option}
                                    className={`quiz-option${state}`}
                                    disabled={picked !== null}
                                    onClick={() => pick(option)}
                                >
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {picked !== null && (
                        <div className="vocab-actions">
                            <p role="status">{picked === question.answer ? 'Chính xác!' : `Sai. Đáp án: ${question.answer}`}</p>
                            <button type="button" className="btn-primary" onClick={next}>
                                {index + 1 < questions.length ? 'Câu tiếp' : 'Xem kết quả'}
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="vocab-card">
                    <h2>Kết quả: {questions.length - wrong.length} / {questions.length} câu đúng</h2>

                    {wrong.length > 0 && (
                        <>
                            <p>Các từ cần ôn lại:</p>
                            <ul>
                                {wrong.map((q, i) => <li key={i}><strong>{q.term}</strong>: {q.answer}</li>)}
                            </ul>
                        </>
                    )}

                    <div className="vocab-actions">
                        <button type="button" className="btn-primary" onClick={() => start(set.cards)}>Làm lại</button>
                        <Link to={`/vocab/${id}/learn`} className="btn-secondary">Ôn bằng thẻ ghi nhớ</Link>
                    </div>
                </div>
            )}
        </div>
    );
}
