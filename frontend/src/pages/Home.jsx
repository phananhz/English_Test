import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main className="admin-container">
      <h1>English Web</h1>
      <nav className="form-actions">
        <Link className="btn-primary" to="/student">Vào trang học viên</Link>
        <Link className="btn-secondary" to="/admin/exams">Quản lý đề thi</Link>
        <Link className="btn-secondary" to="/admin/questions">Quản lý câu hỏi</Link>
      </nav>
    </main>
  );
}
