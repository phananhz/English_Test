require('dotenv').config({ path: require('node:path').join(__dirname, '../.env') });
const { MongoClient, ObjectId } = require('mongoose').mongo;

// Local demo seed. Existing documents are kept as-is.
const uri = process.env.MONGO_URI;
if (!uri) throw new Error('Set MONGO_URI in backend/.env');
const client = new MongoClient(uri);
const id = n => new ObjectId(n.toString(16).padStart(24, '0'));

async function insertMissing(collection, documents) {
  for (const document of documents) {
    await collection.updateOne({ _id: document._id }, { $setOnInsert: document }, { upsert: true });
  }
}

async function seed() {
  await client.connect();
  const quiz = client.db();
  console.log('Seeding ' + quiz.databaseName);
  const exams = [
    { _id: id(11), title: 'English Grammar', description: 'Practice basic English grammar and tenses.' },
    { _id: id(12), title: 'English Vocabulary', description: 'Practice everyday English vocabulary.' },
    { _id: id(13), title: 'Mixed English', description: 'Practice grammar and vocabulary together.' },
    { _id: id(14), title: 'English for Travel', description: 'Practice common phrases for flights and hotels.' },
    { _id: id(15), title: 'Workplace English', description: 'Practice English for emails, meetings and the office.' },
    { _id: id(16), title: 'Food and Restaurants', description: 'Practice ordering food and speaking with restaurant staff.' },
    { _id: id(17), title: 'Shopping and Services', description: 'Practice shopping, paying and asking for help.' },
    { _id: id(18), title: 'Reading Comprehension', description: 'Read short messages and identify the details that matter.' }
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
    ],
    [
      ['Could you tell me where the station ___?', ['is', 'are', 'does', 'be'], 0],
      ['I would like ___ a ticket to London.', ['book', 'booking', 'to book', 'booked'], 2],
      ['Our flight was ___ because of bad weather.', ['packed', 'delayed', 'checked', 'boarded'], 1],
      ['You show your ___ before boarding a plane.', ['receipt', 'menu', 'timetable', 'boarding pass'], 3],
      ['We need to check ___ at the hotel after 2 p.m.', ['in', 'on', 'by', 'at'], 0],
      ['A ticket to a destination and back is a ___ ticket.', ['single', 'return', 'local', 'platform'], 1],
      ['Please fasten your ___ before takeoff.', ['suitcase', 'passport', 'seat belt', 'boarding pass'], 2],
      ['The train leaves ___ platform four.', ['for', 'about', 'with', 'from'], 3],
      ['Could I have a room ___ two nights?', ['for', 'at', 'on', 'of'], 0],
      ['Where can I ___ my checked luggage after landing?', ['turn', 'collect', 'book', 'leave'], 1]
    ],
    [
      ['Please send me the report ___ Friday.', ['by', 'at', 'during', 'from'], 0],
      ['Can we ___ the meeting until next week?', ['attend', 'postpone', 'deliver', 'hire'], 1],
      ['She is responsible ___ training new staff.', ['with', 'on', 'for', 'to'], 2],
      ['A person who works with you is a ___.', ['customer', 'supplier', 'visitor', 'colleague'], 3],
      ['I have attached the file ___ this email.', ['to', 'for', 'at', 'in'], 0],
      ['The final date for submitting a project is the ___.', ['agenda', 'estimate', 'deadline', 'receipt'], 2],
      ['Please reply to ___ that you received the email.', ['hire', 'print', 'cancel', 'confirm'], 3],
      ['I am writing ___ ask for more information.', ['to', 'by', 'for', 'with'], 0],
      ['A list of topics for a meeting is called an ___.', ['invoice', 'agenda', 'office', 'attachment'], 1],
      ['The meeting was called off. What happened?', ['It started early.', 'It changed rooms.', 'It was canceled.', 'It ended late.'], 2]
    ],
    [
      ['Could we see the ___ before ordering?', ['bill', 'menu', 'receipt', 'table'], 1],
      ['I would like soup ___ a starter.', ['as', 'on', 'from', 'at'], 0],
      ['Which word means food served at the end of a meal?', ['starter', 'ingredient', 'dessert', 'main course'], 2],
      ['I am allergic ___ peanuts.', ['with', 'of', 'for', 'to'], 3],
      ['We have a reservation ___ the name Nguyen.', ['under', 'between', 'across', 'during'], 0],
      ['Which meal is usually eaten in the morning?', ['lunch', 'breakfast', 'dinner', 'supper'], 1],
      ['Could you bring us two ___ of water?', ['bowls', 'slices', 'glasses', 'plates'], 2],
      ['If a dish is spicy, it probably contains ___.', ['sugar', 'ice', 'milk', 'chili'], 3],
      ['What do you ask for when you are ready to pay?', ['The bill.', 'A reservation.', 'The starter.', 'A recipe.'], 0],
      ['A vegetarian dish contains no ___.', ['rice', 'meat', 'vegetables', 'beans'], 1]
    ],
    [
      ['Where can I ___ this shirt on?', ['take', 'turn', 'try', 'get'], 2],
      ['How ___ does this jacket cost?', ['much', 'many', 'long', 'often'], 0],
      ['A ___ shows that you paid for something.', ['label', 'receipt', 'basket', 'shelf'], 1],
      ['This sweater is too small. Do you have a ___ size?', ['lower', 'younger', 'shorter', 'larger'], 3],
      ['A refund means the shop gives you your ___ back.', ['money', 'size', 'color', 'price tag'], 0],
      ['Could I pay ___ card?', ['from', 'by', 'on', 'of'], 1],
      ['The store opens at 9 a.m. and closes at 6 p.m. When is it open?', ['At 7 a.m.', 'At 8 p.m.', 'At noon.', 'At midnight.'], 2],
      ['I bought this yesterday. Can I exchange it ___ another color?', ['by', 'at', 'of', 'for'], 3],
      ['Which word means a reduction in price?', ['discount', 'deposit', 'delivery', 'checkout'], 0],
      ['Where do customers usually pay for their items?', ['In the fitting room.', 'At the checkout.', 'At the entrance.', 'In the stockroom.'], 1]
    ],
    [
      ['Notice: The library is closed on Mondays. When can you NOT visit?', ['Monday', 'Tuesday', 'Wednesday', 'Friday'], 0],
      ['Message: Meet me outside the cinema at 6:15. Where is the meeting?', ['Inside the cinema', 'Outside the cinema', 'At the station', 'At a cafe'], 1],
      ['Notice: Bring a pencil and your student card to the exam. What ID do you need?', ['A passport', 'A driving license', 'A student card', 'A library card'], 2],
      ['Email: Please send your report by Thursday. What must you send?', ['A bill', 'A photo', 'A ticket', 'A report'], 3],
      ['Notice: The lift is out of order. Please use the stairs. What should you use?', ['The stairs', 'The lift', 'The side gate', 'The front desk'], 0],
      ['Message: It is raining, so the game is canceled. Why was the game canceled?', ['The team was late.', 'It was raining.', 'The field was full.', 'The tickets sold out.'], 1],
      ['Sign: Buy two notebooks and get a third free. How many notebooks do you pay for?', ['One', 'Three', 'Two', 'Four'], 2],
      ['Notice: The bus leaves at 8:30. Arrive ten minutes early. When should you arrive?', ['8:10', '8:30', '8:40', '8:20'], 3],
      ['Email: The Tuesday class has moved from Room 4 to Room 7. Where is the class now?', ['Room 7', 'Room 4', 'Room 2', 'Room 1'], 0],
      ['Notice: Lunch is served until 2 p.m. Can you order lunch at 2:30 p.m.?', ['Yes, every day.', 'No, lunch service is over.', 'Only on Mondays.', 'Only if you book ahead.'], 1]
    ]
  ];
  const questions = groups.flatMap((group, g) => group.map(([content, options, correctAnswer], i) => ({
    _id: id(100 + g * 10 + i), examId: exams[g]._id, content, options, correctAnswer
  })));
  function sampleResult(n, exam, qs, userId, numberCorrect, unanswered, submittedAt) {
    const answers = qs.map((q, i) => {
      const selectedAnswer = i < numberCorrect ? q.correctAnswer : i >= qs.length - unanswered ? null : (q.correctAnswer + 1) % 4;
      return { questionId: q._id, content: q.content, options: [...q.options], selectedAnswer, correctAnswer: q.correctAnswer, isCorrect: selectedAnswer === q.correctAnswer };
    });
    const correctCount = answers.filter(a => a.isCorrect).length;
    return { _id: id(n), userId, examId: exam._id, examTitle: exam.title, answers, totalQuestions: answers.length, correctCount, score: Math.round(correctCount / answers.length * 1000) / 100, submittedAt: new Date(submittedAt) };
  }
  const vocabSets = [
    { title: 'At the airport', description: 'Từ vựng khi đi máy bay.', words: [
      ['boarding pass', 'thẻ lên máy bay'], ['departure gate', 'cổng khởi hành'],
      ['carry-on bag', 'hành lý xách tay'], ['check in', 'làm thủ tục'],
      ['delay', 'sự chậm trễ'], ['baggage claim', 'khu vực nhận hành lý']
    ] },
    { title: 'At work', description: 'Từ vựng dùng trong công việc.', words: [
      ['colleague', 'đồng nghiệp'], ['deadline', 'hạn chót'],
      ['schedule', 'lịch trình'], ['meeting minutes', 'biên bản cuộc họp'],
      ['attachment', 'tệp đính kèm'], ['feedback', 'phản hồi']
    ] },
    { title: 'Daily routines', description: 'Hoạt động thường ngày.', words: [
      ['wake up', 'thức dậy'], ['get dressed', 'mặc quần áo'],
      ['commute', 'đi lại giữa nhà và nơi làm việc'], ['take a break', 'nghỉ giải lao'],
      ['run errands', 'đi làm việc vặt'], ['go to bed', 'đi ngủ']
    ] },
    { title: 'At a restaurant', description: 'Từ vựng để gọi món và thanh toán.', words: [
      ['reservation', 'đặt bàn'], ['menu', 'thực đơn'], ['starter', 'món khai vị'],
      ['main course', 'món chính'], ['dessert', 'món tráng miệng'], ['bill', 'hóa đơn'],
      ['ingredient', 'nguyên liệu'], ['cutlery', 'dao nĩa và thìa']
    ] },
    { title: 'Shopping essentials', description: 'Từ vựng thường dùng khi mua sắm.', words: [
      ['receipt', 'biên lai'], ['refund', 'hoàn tiền'], ['discount', 'giảm giá'],
      ['fitting room', 'phòng thử đồ'], ['checkout', 'quầy thanh toán'], ['price tag', 'nhãn giá'],
      ['exchange', 'đổi hàng'], ['shopping basket', 'giỏ mua hàng']
    ] },
    { title: 'Getting around town', description: 'Từ vựng để hỏi và chỉ đường.', words: [
      ['intersection', 'giao lộ'], ['crosswalk', 'vạch sang đường'],
      ['turn left', 'rẽ trái'], ['go straight', 'đi thẳng'], ['bus stop', 'trạm xe buýt'],
      ['roundabout', 'vòng xuyến'], ['sidewalk', 'vỉa hè'], ['opposite', 'đối diện']
    ] }
  ];

  await insertMissing(quiz.collection('exams'), exams);
  await insertMissing(quiz.collection('questions'), questions);
  await insertMissing(quiz.collection('vocabsets'), vocabSets.map(({ title, description, words }, index) => ({
    _id: id(301 + index),
    title,
    description,
    cards: words.map(([term, definition]) => ({ term, definition })),
    createdAt: new Date(),
    updatedAt: new Date()
  })));

  // Chi gan lich su mau cho tai khoan demo da co san.
  const student = await quiz.collection('users').findOne({ username: 'student', role: 'user' });
  if (student) {
    const results = [];
    for (const [resultId, examIndex, numberCorrect, unanswered, date] of [
      [201, 0, 8, 0, '2026-12-12T03:00:00Z'],
      [202, 1, 6, 1, '2026-12-13T03:00:00Z'],
      [203, 3, 3, 1, '2026-12-14T03:00:00Z'],
      [204, 4, 4, 0, '2026-12-15T03:00:00Z'],
      [205, 5, 10, 0, '2026-12-15T05:00:00Z'],
      [206, 6, 7, 0, '2026-12-15T07:00:00Z'],
      [207, 7, 5, 3, '2026-12-15T09:00:00Z']
    ]) {
      const exam = await quiz.collection('exams').findOne({ _id: exams[examIndex]._id });
      const examQuestions = await quiz.collection('questions').find({ examId: exam._id }).sort({ _id: 1 }).toArray();
      results.push(sampleResult(resultId, exam, examQuestions, student._id, numberCorrect, unanswered, date));
    }
    await insertMissing(quiz.collection('results'), results);
  } else {
    console.log('Sample results skipped: demo student does not exist.');
  }

  for (const name of ['exams', 'questions', 'results', 'vocabsets']) {
    console.log(name + ': ' + await quiz.collection(name).countDocuments());
  }
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => client.close());
