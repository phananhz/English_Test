<<<<<<< HEAD

import { Routes, Route, Navigate } from 'react-router-dom';

import Home from '../pages/Home.jsx';

import ExamList from '../pages/admin/ExamList.jsx';
import ExamForm from '../pages/admin/ExamForm.jsx';
import ExamQuestions from '../pages/admin/ExamQuestions.jsx';
import ExamQuestionForm from '../pages/admin/ExamQuestionForm.jsx';

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />

            {/* Exam */}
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

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
=======
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
>>>>>>> e30141b0f7c02f6652414434839d0e2af900159f
}
