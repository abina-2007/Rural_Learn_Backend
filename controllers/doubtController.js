const db = require('../config/db');

// Fetch doubts (bilingual and role-filtered)
exports.getDoubts = async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  try {
    let query = '';
    let queryParams = [];

    if (role === 'student') {
      query = `
        SELECT d.*, s.name as subject_name, u.name as teacher_name
        FROM doubts d
        JOIN subjects s ON d.subject_id = s.id
        JOIN users u ON d.teacher_id = u.id
        WHERE d.student_id = ?
        ORDER BY d.created_at DESC
      `;
      queryParams = [userId];
    } else {
      query = `
        SELECT d.*, s.name as subject_name, u.name as student_name
        FROM doubts d
        JOIN subjects s ON d.subject_id = s.id
        JOIN users u ON d.student_id = u.id
        WHERE d.teacher_id = ?
        ORDER BY d.created_at DESC
      `;
      queryParams = [userId];
    }

    const [doubts] = await db.query(query, queryParams);
    res.json(doubts);
  } catch (error) {
    console.error('Error fetching doubts:', error);
    res.status(500).json({ message: 'Server error fetching doubts' });
  }
};

// Ask a doubt (Student only)
exports.askDoubt = async (req, res) => {
  const { question, subjectId } = req.body;
  const studentId = req.user.id;

  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Access denied. Students only.' });
  }

  if (!question || !subjectId) {
    return res.status(400).json({ message: 'Please provide question and subjectId' });
  }

  try {
    // 1. Find the teacher for this subject
    const [subjectRes] = await db.query('SELECT teacher_id FROM subjects WHERE id = ?', [subjectId]);
    if (subjectRes.length === 0) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    const teacherId = subjectRes[0].teacher_id;

    // 2. Insert the doubt
    const [result] = await db.query(
      'INSERT INTO doubts (student_id, teacher_id, subject_id, question, status) VALUES (?, ?, ?, ?, "pending")',
      [studentId, teacherId, subjectId, question]
    );

    // 3. Award "Curious Mind" badge if it's the student's first doubt
    const [doubtCount] = await db.query('SELECT COUNT(*) as count FROM doubts WHERE student_id = ?', [studentId]);
    if (doubtCount[0].count === 1) {
      const [badgeExists] = await db.query(
        'SELECT id FROM user_badges WHERE student_id = ? AND badge_name = ?',
        [studentId, 'Curious Mind']
      );
      if (badgeExists.length === 0) {
        await db.query(
          'INSERT INTO user_badges (student_id, badge_name, badge_icon) VALUES (?, ?, ?)',
          [studentId, 'Curious Mind', 'bi bi-chat-left-text']
        );
      }
    }

    res.status(201).json({
      id: result.insertId,
      student_id: studentId,
      teacher_id: teacherId,
      subject_id: subjectId,
      question,
      status: 'pending'
    });
  } catch (error) {
    console.error('Error creating doubt:', error);
    res.status(500).json({ message: 'Server error asking doubt' });
  }
};

// Answer a doubt (Teacher only)
exports.answerDoubt = async (req, res) => {
  const { id } = req.params; // doubtId
  const { answer } = req.body;
  const teacherId = req.user.id;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  if (!answer) {
    return res.status(400).json({ message: 'Please provide the answer text' });
  }

  try {
    const [doubtRes] = await db.query('SELECT id, teacher_id FROM doubts WHERE id = ?', [id]);
    if (doubtRes.length === 0) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    if (doubtRes[0].teacher_id !== teacherId) {
      return res.status(403).json({ message: 'Access denied. You can only answer doubts assigned to you.' });
    }

    const answeredAt = new Date();
    await db.query(
      'UPDATE doubts SET answer = ?, status = "resolved", answered_at = ? WHERE id = ?',
      [answer, answeredAt, id]
    );

    res.json({ id, answer, status: 'resolved', answered_at: answeredAt });
  } catch (error) {
    console.error('Error answering doubt:', error);
    res.status(500).json({ message: 'Server error answering doubt' });
  }
};
