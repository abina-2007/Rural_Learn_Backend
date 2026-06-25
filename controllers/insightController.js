const db = require('../config/db');

// Run analysis engine and fetch risk alerts (Teacher only)
exports.getRiskAlerts = async (req, res) => {
  const teacherId = req.user.id;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  try {
    // 1. Run dynamic risk assessment to identify students at risk and insert alerts
    const [students] = await db.query('SELECT id, name, last_active_date FROM users WHERE role = "student"');

    for (const student of students) {
      // Check A: Inactivity (no login or activity for > 5 days)
      let isInactive = false;
      let lastActiveMsg = 'Never active';
      
      if (student.last_active_date) {
        const today = new Date();
        const lastActive = new Date(student.last_active_date);
        const diffTime = Math.abs(today - lastActive);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 5) {
          isInactive = true;
          lastActiveMsg = `${diffDays} days of inactivity`;
        }
      } else {
        isInactive = true;
      }

      if (isInactive) {
        // Check if alert already exists for inactivity
        const [alertExists] = await db.query(
          'SELECT id FROM learning_risk_alerts WHERE student_id = ? AND teacher_id = ? AND reason LIKE "%inactivity%" AND status = "active"',
          [student.id, teacherId]
        );
        if (alertExists.length === 0) {
          await db.query(
            'INSERT INTO learning_risk_alerts (student_id, teacher_id, reason, risk_level, status) VALUES (?, ?, ?, "medium", "active")',
            [student.id, teacherId, `Student ${student.name} shows prolonged inactivity (${lastActiveMsg}).`]
          );
        }
      }

      // Check B: Low Quiz Scores (< 50% average score)
      const [attempts] = await db.query(
        'SELECT score, max_score FROM quiz_attempts WHERE student_id = ?',
        [student.id]
      );

      if (attempts.length >= 2) {
        let totalScore = 0;
        let totalMax = 0;
        attempts.forEach(att => {
          totalScore += att.score;
          totalMax += att.max_score;
        });

        const average = (totalScore / totalMax) * 100;
        if (average < 50) {
          const [alertExists] = await db.query(
            'SELECT id FROM learning_risk_alerts WHERE student_id = ? AND teacher_id = ? AND reason LIKE "%quiz score%" AND status = "active"',
            [student.id, teacherId]
          );
          if (alertExists.length === 0) {
            await db.query(
              'INSERT INTO learning_risk_alerts (student_id, teacher_id, reason, risk_level, status) VALUES (?, ?, ?, "high", "active")',
              [student.id, teacherId, `Student ${student.name} has low average quiz scores (${Math.round(average)}%).`]
            );
          }
        }
      }
    }

    // 2. Fetch all active alerts
    const query = `
      SELECT lra.*, u.name as student_name, u.email as student_email
      FROM learning_risk_alerts lra
      JOIN users u ON lra.student_id = u.id
      WHERE lra.teacher_id = ? AND lra.status = "active"
      ORDER BY 
        CASE WHEN lra.risk_level = 'high' THEN 1 WHEN lra.risk_level = 'medium' THEN 2 ELSE 3 END,
        lra.created_at DESC
    `;
    const [alerts] = await db.query(query, [teacherId]);
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching/generating risk alerts:', error);
    res.status(500).json({ message: 'Server error generating risk insights' });
  }
};

// Resolve a risk alert (Teacher only)
exports.resolveAlert = async (req, res) => {
  const { id } = req.params; // alertId
  const teacherId = req.user.id;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  try {
    const [alertRes] = await db.query('SELECT id, teacher_id FROM learning_risk_alerts WHERE id = ?', [id]);
    if (alertRes.length === 0) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    if (alertRes[0].teacher_id !== teacherId) {
      return res.status(403).json({ message: 'Access denied. You can only resolve alerts assigned to you.' });
    }

    await db.query('UPDATE learning_risk_alerts SET status = "resolved" WHERE id = ?', [id]);
    res.json({ message: 'Alert marked as resolved', alertId: id });
  } catch (error) {
    console.error('Error resolving alert:', error);
    res.status(500).json({ message: 'Server error resolving alert' });
  }
};

// Get a list of all students with summary performance data (Teacher only)
exports.getStudentPerformanceList = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  try {
    const query = `
      SELECT u.id, u.name, u.email, u.streak_count, u.last_active_date,
      (SELECT COUNT(*) FROM progress WHERE student_id = u.id AND status = 'completed') as completed_lessons,
      (SELECT COUNT(*) FROM quiz_attempts WHERE student_id = u.id) as quiz_attempts_count,
      (SELECT AVG(score/max_score)*100 FROM quiz_attempts WHERE student_id = u.id) as avg_quiz_score
      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.name ASC
    `;
    const [students] = await db.query(query);
    res.json(students);
  } catch (error) {
    console.error('Error fetching student list:', error);
    res.status(500).json({ message: 'Server error fetching student data' });
  }
};

// Sync student progress on behalf of a student (Teacher only)
exports.syncStudentProgress = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  const { syncCode } = req.body;
  if (!syncCode) {
    return res.status(400).json({ message: 'Sync code is required' });
  }

  try {
    // Decode base64 payload
    const decodedStr = Buffer.from(syncCode, 'base64').toString('utf-8');
    const data = JSON.parse(decodedStr);

    const { studentId, name, streak, pendingAttempts, pendingDoubts } = data;
    if (!studentId) {
      return res.status(400).json({ message: 'Invalid sync code payload' });
    }

    console.log(`Syncing offline records on behalf of student ${name} (ID: ${studentId})`);

    // 1. Update student streak and last active date in database
    await db.query(
      'UPDATE users SET streak_count = ?, last_active_date = CURDATE() WHERE id = ?',
      [streak, studentId]
    );

    // 2. Insert any pending quiz attempts
    let attemptsSynced = 0;
    if (pendingAttempts && pendingAttempts.length > 0) {
      for (const attempt of pendingAttempts) {
        const [exists] = await db.query(
          'SELECT id FROM quiz_attempts WHERE student_id = ? AND quiz_id = ? AND score = ?',
          [studentId, attempt.quizId, attempt.score]
        );
        if (exists.length === 0) {
          await db.query(
            'INSERT INTO quiz_attempts (student_id, quiz_id, score, max_score, completed_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)',
            [studentId, attempt.quizId, attempt.score, attempt.max]
          );
          attemptsSynced++;
        }
      }
    }

    // 3. Insert any pending doubts
    let doubtsSynced = 0;
    if (pendingDoubts && pendingDoubts.length > 0) {
      for (const doubt of pendingDoubts) {
        const [exists] = await db.query(
          'SELECT id FROM doubts WHERE student_id = ? AND question = ? AND subject_id = ?',
          [studentId, doubt.question, doubt.subjectId]
        );
        if (exists.length === 0) {
          // Find teacher_id for this subject to assign doubt
          const [sub] = await db.query('SELECT teacher_id FROM subjects WHERE id = ?', [doubt.subjectId]);
          const assignedTeacher = sub.length > 0 ? sub[0].teacher_id : req.user.id;
          
          await db.query(
            'INSERT INTO doubts (student_id, teacher_id, subject_id, question, status) VALUES (?, ?, ?, ?, "pending")',
            [studentId, assignedTeacher, doubt.subjectId, doubt.question]
          );
          doubtsSynced++;
        }
      }
    }

    res.json({
      success: true,
      message: `Successfully synced records for ${name}!`,
      details: {
        attemptsSynced,
        doubtsSynced,
        updatedStreak: streak
      }
    });

  } catch (error) {
    console.error('Error syncing student progress:', error);
    res.status(400).json({ message: 'Invalid or corrupted sync code payload' });
  }
};
