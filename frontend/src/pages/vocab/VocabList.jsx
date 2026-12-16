import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { getUser } from '../../utils/auth';
import '../../styles/vocab.css';

// Danh sách học phần. Ai cũng học được, chỉ admin thấy nút tạo / sửa / xóa
export default function VocabList() {
    const user = getUser();
    const isAdmin = user && user.role === 'admin';
    const [sets, setSets] = useState([]);
    const [error, setError] = useState('');

    const getSets = async () => {
        try {
            const response = await api.get('/vocab-sets');
            setSets(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Không tải được danh sách học phần');
        }
    };

    // Tải danh sách 1 lần khi mở trang
    useEffect(() => {
        getSets();
    }, []);

    const handleDelete = async (set) => {
        if (!window.confirm(`Xóa học phần "${set.title}"?`)) return;

        try {
            await api.delete(`/vocab-sets/${set._id}`);
            getSets(); // tải lại danh sách sau khi xóa
        } catch (err) {
            setError(err.response?.data?.message || 'Xóa học phần thất bại');
        }
    };

    return (
        <div className="vocab-container">
            <div className="vocab-header">
                <h1>Học từ vựng</h1>
                {isAdmin && <Link to="/vocab/add" className="btn-primary">+ Tạo học phần</Link>}
            </div>

            {error && <p className="error-message" role="alert">{error}</p>}

            {sets.length === 0 && !error && <p>Chưa có học phần nào.</p>}

            <div className="vocab-grid">
                {sets.map(set => (
                    <div className="vocab-card" key={set._id}>
                        <h2>{set.title}</h2>
                        <p className="vocab-muted">{set.cardCount} thuật ngữ</p>
                        {set.description && <p>{set.description}</p>}

                        <div className="vocab-actions">
                            <Link to={`/vocab/${set._id}/learn`} className="btn-primary">Thẻ ghi nhớ</Link>
                            <Link to={`/vocab/${set._id}/quiz`} className="btn-primary">Kiểm tra</Link>
                            {isAdmin && (
                                <>
                                    <Link to={`/vocab/edit/${set._id}`} className="btn-edit">Sửa</Link>
                                    <button type="button" className="btn-delete" onClick={() => handleDelete(set)}>Xóa</button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
