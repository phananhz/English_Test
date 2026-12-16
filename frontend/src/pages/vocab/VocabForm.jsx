import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import '../../styles/vocab.css';

const emptyCard = () => ({ term: '', definition: '' });
const MAX_CARDS = 20; // khớp với giới hạn trong model VocabSet

// Một form dùng cho cả hai trang: /vocab/add (tạo mới) và /vocab/edit/:id (sửa).
// Có id trên URL => đang sửa, không có id => đang tạo mới.
export default function VocabForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [cards, setCards] = useState([emptyCard(), emptyCard()]);
    const [loading, setLoading] = useState(Boolean(id));
    const [error, setError] = useState('');

    // Đang sửa thì tải học phần cũ lên form
    useEffect(() => {
        if (!id) return;
        api.get(`/vocab-sets/${id}`)
            .then(({ data }) => {
                setTitle(data.title);
                setDescription(data.description);
                setCards(data.cards);
            })
            .catch(err => setError(err.response?.data?.message || 'Không tải được học phần'))
            .finally(() => setLoading(false));
    }, [id]);

    // Sửa một ô (term hoặc definition) của thẻ thứ index
    const changeCard = (index, field, value) => {
        const newCards = [...cards];                            // copy mảng, không sửa trực tiếp state
        newCards[index] = { ...newCards[index], [field]: value }; // [field] là tên ô: 'term' hoặc 'definition'
        setCards(newCards);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Bỏ qua dòng để trống cả hai ô
        const filled = cards
            .map(card => ({ term: card.term.trim(), definition: card.definition.trim() }))
            .filter(card => card.term || card.definition);

        if (!title.trim()) {
            setError('Vui lòng nhập tên học phần');
            return;
        }
        // Dòng chỉ điền 1 trong 2 ô là chưa hợp lệ
        const hasHalfCard = filled.some(card => !card.term || !card.definition);
        if (hasHalfCard) {
            setError('Mỗi thẻ cần có cả thuật ngữ và định nghĩa');
            return;
        }
        if (filled.length < 2) {
            setError('Học phần cần ít nhất 2 thẻ');
            return;
        }

        const data = { title: title.trim(), description: description.trim(), cards: filled };

        try {
            if (id) {
                await api.put(`/vocab-sets/${id}`, data); // sửa
            } else {
                await api.post('/vocab-sets', data); // tạo mới
            }
            navigate('/vocab');
        } catch (err) {
            setError(err.response?.data?.message || 'Lưu học phần thất bại');
        }
    };

    if (loading) return <div className="vocab-container">Đang tải...</div>;

    return (
        <div className="vocab-container">
            <div className="vocab-header">
                <h1>{id ? 'Sửa học phần' : 'Tạo học phần'}</h1>
                <Link to="/vocab" className="btn-secondary">Quay lại</Link>
            </div>

            <form className="vocab-form" onSubmit={handleSubmit}>
                {error && <p className="error-message" role="alert">{error}</p>}

                <div className="form-group">
                    <label htmlFor="vocab-title">Tên học phần</label>
                    <input id="vocab-title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
                </div>

                <div className="form-group">
                    <label htmlFor="vocab-description">Mô tả</label>
                    <textarea id="vocab-description" value={description} maxLength={500} rows="2" onChange={(e) => setDescription(e.target.value)} />
                </div>

                {cards.map((card, index) => (
                    <div className="vocab-row" key={index}>
                        <span className="vocab-muted">{index + 1}</span>
                        <input
                            aria-label={`Thuật ngữ ${index + 1}`}
                            placeholder="Thuật ngữ"
                            value={card.term}
                            maxLength={200}
                            onChange={(e) => changeCard(index, 'term', e.target.value)}
                        />
                        <input
                            aria-label={`Định nghĩa ${index + 1}`}
                            placeholder="Định nghĩa"
                            value={card.definition}
                            maxLength={500}
                            onChange={(e) => changeCard(index, 'definition', e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn-delete"
                            aria-label={`Xóa thẻ ${index + 1}`}
                            disabled={cards.length <= 2}
                            onClick={() => setCards(cards.filter((_, i) => i !== index))}
                        >
                            ✕
                        </button>
                    </div>
                ))}

                <div className="form-actions">
                    <button type="button" className="btn-secondary" disabled={cards.length >= MAX_CARDS} onClick={() => setCards([...cards, emptyCard()])}>
                        + Thêm thẻ ({cards.length}/{MAX_CARDS})
                    </button>
                    <button type="submit" className="btn-primary">{id ? 'Lưu thay đổi' : 'Tạo học phần'}</button>
                </div>
            </form>
        </div>
    );
}
