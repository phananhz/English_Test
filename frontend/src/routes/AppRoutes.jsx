import { Routes, Route, Navigate } from 'react-router-dom';

import Home from '../pages/Home.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute.jsx';

import ExamList from '../pages/admin/ExamList.jsx';
import ExamForm from '../pages/admin/ExamForm.jsx';
import ExamQuestions from '../pages/admin/ExamQuestions.jsx';
import ExamQuestionForm from '../pages/admin/ExamQuestionForm.jsx';
import QuestionList from '../pages/admin/QuestionList.jsx';
import QuestionForm from '../pages/admin/QuestionForm.jsx';
import StudentExams from '../pages/student/StudentExams.jsx';
import TakeExam from '../pages/student/TakeExam.jsx';
import ExamHistory from '../pages/student/ExamHistory.jsx';
import ExamResult from '../pages/student/ExamResult.jsx';
import VocabList from '../pages/vocab/VocabList.jsx';
import VocabForm from '../pages/vocab/VocabForm.jsx';
import VocabLearn from '../pages/vocab/VocabLearn.jsx';
import VocabQuiz from '../pages/vocab/VocabQuiz.jsx';

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/student" element={<StudentExams />} />

            <Route element={<ProtectedRoute role="user" />}>
                <Route path="/exam/:id" element={<TakeExam />} />
                <Route path="/history" element={<ExamHistory />} />
                <Route path="/result/:id" element={<ExamResult />} />
            </Route>

            <Route element={<ProtectedRoute role="admin" />}>
                <Route path="/admin/exams" element={<ExamList />} />
                <Route path="/admin/exams/add" element={<ExamForm />} />
                <Route path="/admin/exams/edit/:id" element={<ExamForm />} />
                <Route
                    path="/admin/exams/:id/questions"
                    element={<ExamQuestions />}
                />

                <Route
                    path="/admin/exams/:id/questions/add"
                    element={<ExamQuestionForm />}
                />

                <Route
                    path="/admin/exams/:id/questions/edit/:questionId"
                    element={<ExamQuestionForm />}
                />

                <Route path="/admin/questions" element={<QuestionList />} />
                <Route path="/admin/questions/add" element={<QuestionForm />} />
                <Route path="/admin/questions/edit/:id" element={<QuestionForm />} />
                <Route path="/vocab/add" element={<VocabForm />} />
                <Route path="/vocab/edit/:id" element={<VocabForm />} />
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route path="/vocab" element={<VocabList />} />
                <Route path="/vocab/:id/learn" element={<VocabLearn />} />
                <Route path="/vocab/:id/quiz" element={<VocabQuiz />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}
