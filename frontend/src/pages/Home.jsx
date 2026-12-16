import { Link } from 'react-router-dom';
import { getUser } from '../utils/auth';
import './Home.css';

const adminSections = [
  {
    title: 'Đề thi',
    description: 'Xem danh sách đề, chỉnh tên và mở bộ câu hỏi của từng đề.',
    to: '/admin/exams',
    label: 'Quản lý đề thi',
  },
  {
    title: 'Câu hỏi',
    description: 'Xem và chỉnh nội dung, lựa chọn và đáp án đúng trên tất cả các đề.',
    to: '/admin/questions',
    label: 'Quản lý câu hỏi',
  },
  {
    title: 'Học phần từ vựng',
    description: 'Tạo và cập nhật các bộ từ để học viên ôn bằng thẻ và câu đố.',
    to: '/vocab',
    label: 'Quản lý học phần',
  },
];

const studentSections = [
  {
    title: 'Đề thi',
    description: 'Chọn một đề ngữ pháp, từ vựng hoặc đề tổng hợp.',
    to: '/student',
    label: 'Xem đề thi',
  },
  {
    title: 'Từ vựng',
    description: 'Ôn từ bằng thẻ ghi nhớ, sau đó kiểm tra bằng câu đố.',
    to: '/vocab',
    label: 'Học từ vựng',
  },
  {
    title: 'Lịch sử thi',
    description: 'Xem điểm và đối chiếu đáp án trong các bài đã nộp.',
    to: '/history',
    label: 'Xem kết quả',
  },
];

export default function Home() {
  const user = getUser();
  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'user';
  const sections = isAdmin ? adminSections : studentSections;

  return (
    <main className="admin-container quiz-home">
      <section className="quiz-home-intro">
        <div>
          <h1>{isAdmin ? 'Quản trị English Quiz' : 'Luyện tập tiếng Anh'}</h1>
          <p>{isAdmin
            ? 'Tạo đề và chuẩn bị nội dung học cho học viên.'
            : 'Luyện ngữ pháp và từ vựng theo tốc độ của bạn.'}</p>
        </div>
        <div className="quiz-home-actions">
          {isAdmin ? (
            <Link className="quiz-home-primary" to="/admin/exams/add">+ Tạo đề thi</Link>
          ) : (
            <Link className="quiz-home-primary" to="/student">
              {isStudent ? 'Chọn đề để luyện tập' : 'Xem đề thi'}
            </Link>
          )}
          {!isAdmin && !isStudent && (
            <Link className="quiz-home-secondary" to="/login">Đăng nhập để làm bài</Link>
          )}
        </div>
      </section>

      {(isAdmin || isStudent) && (
        <nav className="quiz-home-grid" aria-label={isAdmin ? 'Công cụ quản trị' : 'Hoạt động học tập'}>
          {sections.map(section => (
            <article className="quiz-home-card" key={section.to}>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
              <Link to={section.to}>
                {section.label} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </nav>
      )}
    </main>
  );
}