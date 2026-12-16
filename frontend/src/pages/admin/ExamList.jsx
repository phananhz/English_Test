
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function ExamList() {
    const navigate = useNavigate();
    const [exams, setExams] = useState([]);

    const getExams = async () => {
        try {
            const response = await api.get('/admin/exams');
            setExams(response.data);
        } catch (error) {
            console.log(error);
            alert('Không thể tải danh sách bài thi!');
        }
    };

    useEffect(() => {
        getExams();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Bạn có chắc muốn xóa bài thi này?')) {
            return;
        }

        try {
            await api.delete(`/admin/exams/${id}`);
            alert('Xóa bài thi thành công!');
            getExams();
        } catch (error) {
            console.log(error);
            alert('Xóa bài thi thất bại!');
        }
    };

    return (
        <div className="admin-container">
            <div className="table-container">
                <table className="admin-table">
                    <caption className="exam-table-caption">
                        <div className="admin-header">
                            <h2>Quản lý đề thi</h2>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => navigate('/admin/exams/add')}
                            >
                                + Thêm đề thi
                            </button>
                        </div>
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">STT</th>
                            <th scope="col">Tên đề thi</th>
                            <th scope="col">Mô tả</th>
                            <th scope="col">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {exams.length === 0 && (
                            <tr><td colSpan={4}>Chưa có đề thi nào.</td></tr>
                        )}
                        {exams.map((exam, index) => (
                            <tr key={exam._id}>
                                <td>{index + 1}</td>
                                <td>{exam.title}</td>
                                <td>{exam.description}</td>
                                <td>
                                    <div className="action-buttons exam-table-actions">
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={() => navigate('/admin/exams/' + exam._id + '/questions')}
                                        >
                                            Xem câu hỏi
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-edit"
                                            onClick={() => navigate('/admin/exams/edit/' + exam._id)}
                                        >
                                            Sửa
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() => handleDelete(exam._id)}
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
