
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
            <div className="admin-header">
                <h2>Quản lý bài thi</h2>

                <button
                    className="btn-primary"
                    onClick={() => navigate('/admin/exams/add')}
                >
                    + Thêm Exam
                </button>
            </div>

            {exams.length === 0 ? (
                <p>Chưa có bài thi nào.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Tên bài thi</th>
                            <th>Mô tả</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {exams.map((exam, index) => (
                            <tr key={exam._id}>
                                <td>{index + 1}</td>
                                <td>{exam.title}</td>
                                <td>{exam.description}</td>
                                <td>
                                    <button
                                        className="btn-primary"
                                        onClick={() =>
                                            navigate(
                                                `/admin/exams/${exam._id}/questions`
                                            )
                                        }
                                    >
                                        Xem câu hỏi
                                    </button>

                                    <button
                                        className="btn-edit"
                                        onClick={() =>
                                            navigate(
                                                `/admin/exams/edit/${exam._id}`
                                            )
                                        }
                                    >
                                        Sửa
                                    </button>

                                    <button
                                        className="btn-delete"
                                        onClick={() => handleDelete(exam._id)}
                                    >
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
