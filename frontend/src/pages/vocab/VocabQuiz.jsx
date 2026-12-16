import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useQuizData from '../student/useQuizData';
import shuffle from '../../utils/shuffle';
import '../../styles/vocab.css';

// Tạo câu hỏi trắc nghiệm: mỗi câu hỏi 1 thuật ngữ, có tối đa 4 đáp án.
// 1 đáp án đúng là nghĩa của thẻ đó, các đáp án sai lấy nghĩa của thẻ khác.
const makeQuestions = (cards) => {
    // Lấy danh sách nghĩa, bỏ nghĩa trùng nhau
    const allDefinitions = [];
    for (const card of cards) {
        if (!allDefinitions.includes(card.definition)) {
            allDefinitions.push(card.definition);
        }
    }

    const questions = [];
    for (const card of shuffle(cards)) {
        const wrongDefinitions = allDefinitions.filter(d => d !== card.definition);
        const threeWrong = shuffle(wrongDefinitions).slice(0, 3);

        questions.push({
            term: card.term,
            answer: card.definition,
            options: shuffle([card.definition, ...threeWrong])
        });
    }
    return questions;
};

export default function VocabQuiz() {
    const { id } = useParams();
    const { data: set, error } = useQuizData(`/vocab-sets/${id}`);

    const [questions, setQuestions] = useState([]);
    const [index, setIndex] = useState(0);      // đang ở câu thứ mấy
    const [picked, setPicked] = useState(null); // đáp án đã chọn ở câu này (null = chưa chọn)
    const [wrong, setWrong] = useState([]);     // các câu trả lời sai

    const start = (cards) => {
        setQuestions(makeQuestions(cards));
        setIndex(0);
        setPicked(null);
        setWrong([]);
    };

    // Tải xong học phần thì tạo câu hỏi
    useEffect(() => {
        if (set) start(set.cards);
    }, [set]);

    const pick = (option) => {
        if (picked !== null) return; // mỗi câu chỉ chọn 1 lần
        setPicked(option);
        if (option !== questions[index].answer) {
            setWrong([...wrong, questions[index]]);
        }
    };

    const next = () => {
        setIndex(index + 1);
        setPicked(null);
    };

    // Màu của đáp án sau khi đã chọn: đúng tô xanh, đáp án mình chọn sai tô đỏ
    const getOptionClass = (option, question) => {
        if (picked === null) return 'quiz-option';
        if (option === question.answer) return 'quiz-option correct';
        if (option === picked) return 'quiz-option wrong';
        return 'quiz-option';
    };

    if (error) {
        return <div className="vocab-container"><p className="error-message" role="alert">{error}</p></div>;
    }
    if (!set || questions.length === 0) {
        return <div className="vocab-container">Đang tải...</div>;
    }

    const question = questions[index]; // undefined khi đã làm hết câu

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
                        {question.options.map(option => (
                            <button
                                type="button"
                                key={option}
                                className={getOptionClass(option, question)}
                                disabled={picked !== null}
                                onClick={() => pick(option)}
                            >
                                {option}
                            </button>
                        ))}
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
