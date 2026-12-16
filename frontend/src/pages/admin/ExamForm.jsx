import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function ExamForm() {
    const { id } = useParams();

    return <ExamEditor key={id || 'new'} id={id} />;
}

function ExamEditor({ id }) {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [saveError, setSaveError] = useState('');

    useEffect(() => {
        if (!id) return;

        const controller = new AbortController();

        async function loadExam() {
            try {
                const { data } = await api.get('/admin/exams', {
                    signal: controller.signal
                });
                const exam = data.find(item => item._id === id);

                if (!exam) {
                    setLoadError('Không tìm thấy đề thi.');
                    return;
                }

                setTitle(exam.title);
                setDescription(exam.description ?? '');
            } catch (error) {
                if (!controller.signal.aborted) {
                    setLoadError(error.response?.data?.message || 'Không thể tải đề thi.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadExam();
        return () => controller.abort();
    }, [id]);

    async function handleSubmit(event) {
        event.preventDefault();
        setSaveError('');

        const exam = { title: title.trim(), description: description.trim() };
        if (!exam.title) {
            setSaveError('Vui lòng nhập tên đề thi.');
            return;
        }

        setSaving(true);
        try {
            if (id) {
                await api.put('/admin/exams/' + id, exam);
            } else {
                await api.post('/admin/exams', exam);
            }
            navigate('/admin/exams');
        } catch (error) {
            setSaveError(error.response?.data?.message || 'Không thể lưu đề thi.');
            setSaving(false);
        }
    }

    return (
        <div className="admin-container">
            <div className="admin-header">
                <h1>{id ? 'Sửa đề thi' : 'Thêm đề thi'}</h1>
                <Link to="/admin/exams" className="btn-secondary">Quay lại</Link>
            </div>

            {loading && <p>Đang tải đề thi...</p>}
            {loadError && <p className="error-message" role="alert">{loadError}</p>}

            {!loading && !loadError && (
                <form className="exam-form" onSubmit={handleSubmit}>
                    {saveError && <p className="error-message" role="alert">{saveError}</p>}

                    <div className="form-group">
                        <label htmlFor="exam-title">Tên đề thi</label>
                        <input
                            id="exam-title"
                            value={title}
                            onChange={event => setTitle(event.target.value)}
                            disabled={saving}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="exam-description">Mô tả</label>
                        <textarea
                            id="exam-description"
                            value={description}
                            onChange={event => setDescription(event.target.value)}
                            disabled={saving}
                        />
                    </div>

                    <button className="btn-primary" type="submit" disabled={saving}>
                        {saving ? 'Đang lưu...' : 'Lưu đề thi'}
                    </button>
                </form>
            )}
        </div>
    );
}
