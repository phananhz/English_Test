import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useQuizData from '../student/useQuizData';
import shuffle from '../../utils/shuffle';
import '../../styles/vocab.css';

// Thẻ ghi nhớ: lật thẻ, đánh dấu đã thuộc / chưa thuộc, học lại thẻ chưa thuộc
// shortcut: tiến độ chỉ giữ trong lần học này, lưu vào DB nếu nhóm cần thống kê
export default function VocabLearn() {
    const { id } = useParams();
    const { data: set, error } = useQuizData(`/vocab-sets/${id}`);

    const [deck, setDeck] = useState([]);
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [notKnown, setNotKnown] = useState([]);

    const start = (cards) => {
        setDeck(cards);
        setIndex(0);
        setFlipped(false);
        setNotKnown([]);
    };

    useEffect(() => {
        if (set) start(set.cards);
    }, [set]);

    const answer = (known) => {
        if (!known) setNotKnown([...notKnown, deck[index]]);
        setIndex(index + 1);
        setFlipped(false);
    };

    if (error) return <div className="vocab-container"><p className="error-message" role="alert">{error}</p></div>;
    if (!set) return <div className="vocab-container">Đang tải...</div>;

    const card = deck[index];

    return (
        <div className="vocab-container">
            <div className="vocab-header">
                <h1>{set.title}</h1>
                <Link to="/vocab" className="btn-secondary">Quay lại</Link>
            </div>

            {card ? (
                <>
                    <p className="vocab-muted">Thẻ {index + 1} / {deck.length}</p>

                    <button
                        type="button"
                        className={`flashcard${flipped ? ' flipped' : ''}`}
                        onClick={() => setFlipped(!flipped)}
                    >
                        <span aria-live="polite">{flipped ? card.definition : card.term}</span>
                    </button>

                    <div className="vocab-actions vocab-center">
                        <button type="button" className="btn-delete" onClick={() => answer(false)}>Chưa thuộc</button>
                        <button type="button" className="btn-primary" onClick={() => answer(true)}>Đã thuộc</button>
                    </div>
                    <p className="vocab-muted vocab-center">Bấm vào thẻ để lật</p>
                </>
            ) : (
                <div className="vocab-card vocab-center">
                    <h2>Hoàn thành!</h2>
                    <p>Bạn đã thuộc {deck.length - notKnown.length} / {deck.length} thẻ.</p>

                    <div className="vocab-actions vocab-center">
                        {notKnown.length > 0 && (
                            <button type="button" className="btn-primary" onClick={() => start(notKnown)}>
                                Học lại {notKnown.length} thẻ chưa thuộc
                            </button>
                        )}
                        <button type="button" className="btn-secondary" onClick={() => start(set.cards)}>Học lại từ đầu</button>
                        <button type="button" className="btn-secondary" onClick={() => start(shuffle(set.cards))}>Trộn thẻ và học lại</button>
                        <Link to={`/vocab/${id}/quiz`} className="btn-primary">Làm bài kiểm tra</Link>
                    </div>
                </div>
            )}
        </div>
    );
}
