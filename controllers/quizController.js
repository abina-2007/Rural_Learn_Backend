const db = require('../config/db');

// Get details of a single quiz including questions
exports.getQuizById = async (req, res) => {
  const { id } = req.params;

  try {
    const [quizRes] = await db.query('SELECT * FROM quizzes WHERE id = ?', [id]);
    if (quizRes.length === 0) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    const quiz = quizRes[0];

    // Retrieve questions. If role is student, we can omit correct_option from the client view,
    // but here we send options and evaluate on submission. To let the client render questions,
    // we fetch option_a, b, c, d. If they need to check answers after submission, they get it then.
    const [questions] = await db.query(
      'SELECT id, quiz_id, question_text, option_a, option_b, option_c, option_d FROM questions WHERE quiz_id = ?',
      [id]
    );

    res.json({
      quiz,
      questions
    });
  } catch (error) {
    console.error('Error fetching quiz details:', error);
    res.status(500).json({ message: 'Server error fetching quiz details' });
  }
};

// Submit quiz attempt (Student only)
exports.submitAttempt = async (req, res) => {
  const { id } = req.params; // quizId
  const { answers } = req.body; // Map of questionId -> selectedOption ('A', 'B', 'C', 'D')
  const studentId = req.user.id;

  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Access denied. Students only.' });
  }

  try {
    const [questions] = await db.query('SELECT id, correct_option, explanation FROM questions WHERE quiz_id = ?', [id]);
    if (questions.length === 0) {
      return res.status(404).json({ message: 'No questions found for this quiz' });
    }

    let score = 0;
    const maxScore = questions.length;
    const details = [];

    // Evaluate answers
    questions.forEach(q => {
      const selected = answers[q.id];
      const isCorrect = selected === q.correct_option;
      if (isCorrect) score += 1;
      
      details.push({
        questionId: q.id,
        selectedOption: selected || null,
        correctOption: q.correct_option,
        isCorrect,
        explanation: q.explanation
      });
    });

    // Save attempt
    const [result] = await db.query(
      'INSERT INTO quiz_attempts (student_id, quiz_id, score, max_score) VALUES (?, ?, ?, ?)',
      [studentId, id, score, maxScore]
    );

    // If score is 100% (maxScore > 0), award "Quiz Champ" badge
    if (score === maxScore && maxScore > 0) {
      const [badgeExists] = await db.query(
        'SELECT id FROM user_badges WHERE student_id = ? AND badge_name = ?',
        [studentId, 'Quiz Champ']
      );
      if (badgeExists.length === 0) {
        await db.query(
          'INSERT INTO user_badges (student_id, badge_name, badge_icon) VALUES (?, ?, ?)',
          [studentId, 'Quiz Champ', 'bi bi-award']
        );
      }
    }

    res.status(201).json({
      attemptId: result.insertId,
      score,
      maxScore,
      details
    });
  } catch (error) {
    console.error('Error submitting quiz attempt:', error);
    res.status(500).json({ message: 'Server error submitting quiz' });
  }
};

// Create a new quiz and add questions (Teacher only)
exports.createQuiz = async (req, res) => {
  const { subjectId } = req.params;
  const { title, description, questions } = req.body;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  if (!title || !description || !questions || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ message: 'Please provide quiz title, description and questions' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Insert Quiz
    const [quizResult] = await connection.query(
      'INSERT INTO quizzes (subject_id, title, description) VALUES (?, ?, ?)',
      [subjectId, title, description]
    );
    const quizId = quizResult.insertId;

    // 2. Insert Questions
    for (const q of questions) {
      await connection.query(
        'INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [quizId, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option, q.explanation || null]
      );
    }

    await connection.commit();
    res.status(201).json({ id: quizId, title, description, questionsCount: questions.length });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating quiz:', error);
    res.status(500).json({ message: 'Server error creating quiz' });
  } finally {
    connection.release();
  }
};

// Get quiz attempts for logged-in student
exports.getMyAttempts = async (req, res) => {
  const studentId = req.user.id;

  try {
    const query = `
      SELECT qa.*, q.title as quiz_title, s.name as subject_name
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      JOIN subjects s ON q.subject_id = s.id
      WHERE qa.student_id = ?
      ORDER BY qa.completed_at DESC
    `;
    const [attempts] = await db.query(query, [studentId]);
    res.json(attempts);
  } catch (error) {
    console.error('Error fetching quiz attempts:', error);
    res.status(500).json({ message: 'Server error fetching quiz attempts' });
  }
};

// Announcements
exports.getAnnouncements = async (req, res) => {
  try {
    const query = `
      SELECT a.*, s.name as subject_name 
      FROM announcements a
      JOIN subjects s ON a.subject_id = s.id
      ORDER BY a.created_at DESC
    `;
    const [announcements] = await db.query(query);
    res.json(announcements);
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ message: 'Server error fetching announcements' });
  }
};

exports.createAnnouncement = async (req, res) => {
  const { title, content, subjectId } = req.body;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  if (!title || !content || !subjectId) {
    return res.status(400).json({ message: 'Please provide title, content and subjectId' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO announcements (subject_id, title, content) VALUES (?, ?, ?)',
      [subjectId, title, content]
    );
    res.status(201).json({ id: result.insertId, title, content, subject_id: subjectId });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ message: 'Server error creating announcement' });
  }
};
