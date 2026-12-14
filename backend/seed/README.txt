ENGLISH QUIZ - MONGODB
Database: english_quiz

1. Khởi tạo dữ liệu demo:
   mongosh "mongodb://127.0.0.1:27017" --file init-db.js
   Hoặc mở mongosh rồi dùng load("C:/duong-dan/init-db.js").
   Script không xóa/ghi đè dữ liệu; bỏ qua seed nếu một collection đã có dữ liệu.
   Chỉ chạy với database demo. Nếu seed dở dang, kiểm tra dữ liệu trước khi xử lý.

2. Kiểm tra:
   use english_quiz
   show collections
   db.users.find({}, {password: 0})
   db.exams.find()
   db.questions.find()
   db.results.find()

3. Tài khoản DEMO (đổi mật khẩu hoặc bỏ seed khi triển khai thật):
   admin / Admin@123
   student / User@123
   Password đã hash bcrypt cost 10.

4. Tích hợp backend:
   npm install mongoose
   Copy 4 file trong models/ vào backend/models/.
   MONGO_URI=mongodb://127.0.0.1:27017/english_quiz
   await mongoose.connect(process.env.MONGO_URI);
   Các model dùng CommonJS (require/module.exports).
   User.password có select:false; login cần User.findOne({username}).select('+password').
   Đăng ký hash mật khẩu bằng bcrypt và ép role='user'.
   Khi update bằng findByIdAndUpdate, dùng {new:true, runValidators:true}.

5. Quy ước:
   options = [A, B, C, D]; correctAnswer/selectedAnswer = 0/1/2/3.
   selectedAnswer = null nếu chưa trả lời.
   Backend lấy userId từ JWT, không lấy từ request body.
   Khi lấy đề cho User, loại correctAnswer khỏi response.
   Khi nộp bài: lấy toàn bộ câu hỏi của examId từ DB, kiểm tra đề tồn tại,
   không rỗng; kiểm tra questionId thuộc đề, không trùng, đáp án hợp lệ;
   tự tạo snapshot answers (kể cả câu bỏ trống), chấm điểm và lưu Result.
   Score = Math.round(correctCount / totalQuestions * 1000) / 100.
   Số câu chưa trả lời = answers.filter(a => a.selectedAnswer === null).length.
   Số câu sai = totalQuestions - correctCount - số câu chưa trả lời.
   Không lưu score/correctAnswer do client cung cấp.
   Kiểm tra quyền sở hữu khi truy vấn result: {_id: resultId, userId: req.user.userId}.
   Khi thêm/sửa Question, kiểm tra examId tồn tại. Khi xóa Exam, xóa Question
   thuộc Exam nhưng không xóa Result; dùng examTitle và answers snapshot để xem lịch sử.
   MongoDB không tự enforce foreign key. Các kiểm tra liên collection và tính điểm
   thuộc controller; model chỉ kiểm tra kiểu dữ liệu và giới hạn đơn giản.

6. Dữ liệu demo: 2 users, 3 exams, 30 questions, 2 results.
