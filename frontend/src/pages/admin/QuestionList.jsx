
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function QuestionList() {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);

    const getQuestions = async () => {
        try {
            const response = await api.get('/admin/questions');
            setQuestions(response.data);
        } catch (error) {
            alert(error.response?.data?.message || 'Cannot load questions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getQuestions();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this question?')) {
            return;
        }

        try {
            await api.delete(`/admin/questions/${id}`);

            alert('Delete question successfully');
            getQuestions();
        } catch (error) {
            alert(error.response?.data?.message || 'Delete question failed');
        }
    };

    return (
        <div className="admin-container">
            <div className="admin-header">
                <div>
                    <h1>Question Management</h1>
                    <p>Manage questions and answers</p>
                </div>

                <Link to="/admin/questions/add" className="btn-primary">
                    + Add Question
                </Link>
            </div>

            {loading ? (
                <p>Loading questions...</p>
            ) : (
                <div className="table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>No.</th>
                                <th>Exam</th>
                                <th>Question</th>
                                <th>Correct Answer</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {questions.length > 0 ? (
                                questions.map((question, index) => (
                                    <tr key={question._id}>
                                        <td>{index + 1}</td>
                                        <td>{question.examId?.title || 'No exam'}</td>
                                        <td>{question.content}</td>
                                        <td>
                                            {question.options[question.correctAnswer]}
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <Link
                                                    to={`/admin/questions/edit/${question._id}`}
                                                    className="btn-edit"
                                                >
                                                    Edit
                                                </Link>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => handleDelete(question._id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="empty-message">
                                        No questions found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
