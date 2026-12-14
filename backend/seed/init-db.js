// Run: mongosh "mongodb://127.0.0.1:27017" --file init-db.js
// Demo database only. Does not delete or overwrite existing data.
const quiz = db.getSiblingDB('english_quiz');
for (const name of ['users', 'exams', 'questions', 'results']) {
  if (!quiz.getCollectionNames().includes(name)) quiz.createCollection(name);
}
quiz.users.createIndex({ username: 1 }, { unique: true });
quiz.questions.createIndex({ examId: 1 });
quiz.results.createIndex({ userId: 1, submittedAt: -1 });

// Do not insert demo records into a populated database.
if (['users', 'exams', 'questions', 'results'].some(n => quiz.getCollection(n).countDocuments({}) > 0)) {
  print('Database already contains data. Demo seed skipped; indexes ensured.');
} else {
  const id = n => ObjectId(n.toString(16).padStart(24, '0'));
  const users = [
    { _id: id(1), username: 'admin', password: '$2b$10$7cbV81Lcb3b.PKrMzhNFOekO5swWad6PW3H6fWZoKJzlcrcIupn..', role: 'admin' },
    { _id: id(2), username: 'student', password: '$2b$10$4oQ.iLF47HwrTkx5LxYh6eWs4JNTOojPEGB1oj5Uw6kD4riO2spsC', role: 'user' }
  ];
  const exams = [
    { _id: id(11), title: 'English Grammar', description: 'Practice basic English grammar and tenses.' },
    { _id: id(12), title: 'English Vocabulary', description: 'Practice everyday English vocabulary.' },
    { _id: id(13), title: 'Mixed English', description: 'Practice grammar and vocabulary together.' }
  ];
  // [content, four options, correct answer index (0=A, 1=B, 2=C, 3=D)]
  const groups = [
    [
      ['She ___ to school every day.', ['go', 'goes', 'going', 'gone'], 1],
      ['They ___ watching TV now.', ['is', 'am', 'be', 'are'], 3],
      ['I ___ my homework yesterday.', ['did', 'do', 'does', 'doing'], 0],
      ['We have lived here ___ 2020.', ['for', 'at', 'since', 'on'], 2],
      ['There ___ two books on the table.', ['is', 'are', 'am', 'be'], 1],
      ['He is taller ___ his brother.', ['as', 'from', 'to', 'than'], 3],
      ['I ___ a student.', ['am', 'is', 'are', 'be'], 0],
      ['She can ___ very well.', ['sings', 'sang', 'sing', 'singing'], 2],
      ['This is ___ apple.', ['a', 'an', 'some', 'many'], 1],
      ['If it rains, we ___ stay home.', ['were', 'did', 'have', 'will'], 3]
    ],
    [
      ['What is the opposite of "hot"?', ['cold', 'warm', 'dry', 'bright'], 0],
      ['A person who teaches is a ___.', ['doctor', 'driver', 'teacher', 'farmer'], 2],
      ['Which animal can fly?', ['cat', 'bird', 'dog', 'cow'], 1],
      ['Which word means very big?', ['tiny', 'short', 'weak', 'huge'], 3],
      ['What is the opposite of "early"?', ['late', 'fast', 'young', 'near'], 0],
      ['Where can you borrow books?', ['hospital', 'airport', 'library', 'market'], 2],
      ['Which one is a fruit?', ['carrot', 'apple', 'rice', 'bread'], 1],
      ['Which word means not difficult?', ['heavy', 'busy', 'dark', 'easy'], 3],
      ['What do you use to tell the time?', ['clock', 'chair', 'spoon', 'shoe'], 0],
      ['Which word is similar in meaning to "happy"?', ['angry', 'sad', 'glad', 'tired'], 2]
    ],
    [
      ['My father works ___ a hospital.', ['on', 'at', 'by', 'to'], 1],
      ['The opposite of "expensive" is ___.', ['large', 'clean', 'cheap', 'long'], 2],
      ['How ___ water do you drink every day?', ['much', 'many', 'often', 'old'], 0],
      ['Yesterday, we ___ to the cinema.', ['go', 'goes', 'going', 'went'], 3],
      ['A place where planes take off is an ___.', ['office', 'airport', 'school', 'hotel'], 1],
      ['She is interested ___ music.', ['at', 'on', 'in', 'to'], 2],
      ['I usually ___ breakfast at 7 a.m.', ['have', 'has', 'having', 'had'], 0],
      ['Which word is a color?', ['table', 'Monday', 'winter', 'green'], 3],
      ['He ___ not like coffee.', ['do', 'does', 'doing', 'done'], 1],
      ['Which word means a trip from one place to another?', ['meal', 'lesson', 'journey', 'room'], 2]
    ]
  ];
  const questions = groups.flatMap((group, g) => group.map(([content, options, correctAnswer], i) => ({
    _id: id(100 + g * 10 + i), examId: exams[g]._id, content, options, correctAnswer
  })));
  function sampleResult(n, exam, numberCorrect, unanswered, submittedAt) {
    const qs = questions.filter(q => q.examId.equals(exam._id));
    const answers = qs.map((q, i) => {
      const selectedAnswer = i < numberCorrect ? q.correctAnswer : i >= qs.length - unanswered ? null : (q.correctAnswer + 1) % 4;
      return { questionId: q._id, content: q.content, options: [...q.options], selectedAnswer, correctAnswer: q.correctAnswer, isCorrect: selectedAnswer === q.correctAnswer };
    });
    const correctCount = answers.filter(a => a.isCorrect).length;
    return { _id: id(n), userId: users[1]._id, examId: exam._id, examTitle: exam.title, answers, totalQuestions: answers.length, correctCount, score: Math.round(correctCount / answers.length * 1000) / 100, submittedAt: new Date(submittedAt) };
  }
  quiz.users.insertMany(users);
  quiz.exams.insertMany(exams);
  quiz.questions.insertMany(questions);
  quiz.results.insertMany([
    sampleResult(201, exams[0], 8, 0, '2026-12-12T03:00:00Z'),
    sampleResult(202, exams[1], 6, 1, '2026-12-13T03:00:00Z')
  ]);
  print('English Quiz demo seeded. Demo logins: admin / Admin@123; student / User@123');
}
for (const name of ['users', 'exams', 'questions', 'results']) print(name + ': ' + quiz.getCollection(name).countDocuments({}));
