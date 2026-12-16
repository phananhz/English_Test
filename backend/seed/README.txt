ENGLISH QUIZ - MONGODB
Database: english_quiz

1. Khởi tạo dữ liệu demo:
   Từ thư mục backend, chạy: node seed/init-db.js
   Script dùng MONGO_URI trong backend/.env. Chỉ chạy với database demo.
   Chạy lại chỉ bổ sung bản ghi mẫu còn thiếu, giữ nguyên các bản ghi đã có.
   Script không tạo hoặc sửa tài khoản. Kết quả mẫu chỉ được thêm nếu đã có tài khoản student với role user.

2. Kiểm tra:
   use english_quiz
   show collections
   db.users.find({}, {password: 0})
   db.exams.find()
   db.questions.find()
   db.results.find()
   db.vocabsets.find()

3. Tài khoản từ seed cũ, nếu database đã có sẵn:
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

6. Dữ liệu demo: 8 đề thi, 80 câu hỏi, 6 học phần từ vựng và tối đa 7 kết quả mẫu.
