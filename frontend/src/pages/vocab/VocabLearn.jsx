import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useQuizData from '../student/useQuizData';
import shuffle from '../../utils/shuffle';
import '../../styles/vocab.css';

// Học bằng thẻ ghi nhớ.
// Mỗi vòng đi qua các thẻ; thẻ bấm "Chưa thuộc" được gom lại và học lại ở vòng sau,
// lặp đến khi mọi thẻ đều "Đã thuộc".
// shortcut: tiến độ chỉ giữ trong lần học này, lưu vào DB nếu nhóm cần thống kê
export default function VocabLearn() {
    const { id } = useParams();
    const { data: set, error } = useQuizData(`/vocab-sets/${id}`);

    const [deck, setDeck] = useState([]);         // các thẻ của vòng hiện tại
    const [index, setIndex] = useState(0);        // đang ở thẻ thứ mấy trong vòng
    const [flipped, setFlipped] = useState(false); // thẻ đang lật (hiện nghĩa) hay chưa
    const [notKnown, setNotKnown] = useState([]); // thẻ chưa thuộc trong vòng này
    const [round, setRound] = useState(1);        // vòng thứ mấy

    // Bắt đầu một vòng mới với danh sách thẻ cards
    const startRound = (cards, roundNumber) => {
        setDeck(cards);
        setIndex(0);
        setFlipped(false);
        setNotKnown([]);
        setRound(roundNumber);
    };

    // Tải xong học phần thì bắt đầu vòng 1
    useEffect(() => {
        if (set) startRound(set.cards, 1);
    }, [set]);

    // Gọi khi bấm "Đã thuộc" (known = true) hoặc "Chưa thuộc" (known = false)
    const answer = (known) => {
        let missed = notKnown;
        if (!known) {
            missed = [...notKnown, deck[index]];
        }

        const isLastCard = index === deck.length - 1;

        // Hết vòng mà vẫn còn thẻ chưa thuộc: học lại các thẻ đó ở vòng sau
        if (isLastCard && missed.length > 0) {
            startRound(missed, round + 1);
            return;
        }

        // Còn thẻ thì sang thẻ tiếp. Hết vòng và thuộc hết thì index vượt quá deck => hiện "Hoàn thành"
        setNotKnown(missed);
        setIndex(index + 1);
        setFlipped(false);
    };

    if (error) {
        return <div className="vocab-container"><p className="error-message" role="alert">{error}</p></div>;
    }
    if (!set) {
        return <div className="vocab-container">Đang tải...</div>;
    }

    const card = deck[index]; // undefined khi đã học xong

    return (
        <div className="vocab-container">
            <div className="vocab-header">
                <h1>{set.title}</h1>
                <Link to="/vocab" className="btn-secondary">Quay lại</Link>
            </div>

            {card ? (
                <>
                    <p className="vocab-muted">
                        {round > 1 && `Vòng ${round}: học lại ${deck.length} thẻ chưa thuộc. `}
                        Thẻ {index + 1} / {deck.length}
                    </p>

                    <button
                        type="button"
                        className={flipped ? 'flashcard flipped' : 'flashcard'}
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
                    <p>Bạn đã thuộc cả {set.cards.length} thẻ sau {round} vòng.</p>

                    <div className="vocab-actions vocab-center">
                        <button type="button" className="btn-secondary" onClick={() => startRound(set.cards, 1)}>Học lại từ đầu</button>
                        <button type="button" className="btn-secondary" onClick={() => startRound(shuffle(set.cards), 1)}>Trộn thẻ và học lại</button>
                        <Link to={`/vocab/${id}/quiz`} className="btn-primary">Làm bài kiểm tra</Link>
                    </div>
                </div>
            )}

            {/* Danh sách tất cả thẻ của học phần, giống Quizlet */}
            <section className="term-list" aria-labelledby="term-list-title">
                <h2 id="term-list-title">Thuật ngữ trong học phần ({set.cards.length})</h2>
                <ul>
                    {set.cards.map((item, i) => (
                        <li key={i} className="term-row">
                            <span className="term-term">{item.term}</span>
                            <span>{item.definition}</span>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
