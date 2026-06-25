const db = require('../config/db');

// Get all subjects
exports.getSubjects = async (req, res) => {
  try {
    const query = `
      SELECT s.*, u.name as teacher_name, 
      (SELECT COUNT(*) FROM materials WHERE subject_id = s.id) as materials_count,
      (SELECT COUNT(*) FROM quizzes WHERE subject_id = s.id) as quizzes_count
      FROM subjects s
      JOIN users u ON s.teacher_id = u.id
    `;
    const [subjects] = await db.query(query);
    res.json(subjects);
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ message: 'Server error fetching subjects' });
  }
};

// Get details of a single subject including materials and student progress
exports.getSubjectById = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const role = req.user.role;

  try {
    // 1. Get Subject
    const [subjectRes] = await db.query('SELECT s.*, u.name as teacher_name FROM subjects s JOIN users u ON s.teacher_id = u.id WHERE s.id = ?', [id]);
    if (subjectRes.length === 0) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    const subject = subjectRes[0];

    // 2. Get Materials
    let materialsQuery = 'SELECT * FROM materials WHERE subject_id = ?';
    let queryParams = [id];

    if (role === 'student') {
      // Join progress table to fetch if this student started or completed the material
      materialsQuery = `
        SELECT m.*, p.status as progress_status 
        FROM materials m
        LEFT JOIN progress p ON m.id = p.material_id AND p.student_id = ?
        WHERE m.subject_id = ?
      `;
      queryParams = [userId, id];
    }

    const [materials] = await db.query(materialsQuery, queryParams);
    
    // Add quizzes available for this subject
    const [quizzes] = await db.query('SELECT id, title, description FROM quizzes WHERE subject_id = ?', [id]);

    res.json({
      subject,
      materials,
      quizzes
    });
  } catch (error) {
    console.error('Error fetching subject details:', error);
    res.status(500).json({ message: 'Server error fetching subject details' });
  }
};

// Create a new subject (Teacher only)
exports.createSubject = async (req, res) => {
  const { name, description } = req.body;
  const teacherId = req.user.id;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  if (!name || !description) {
    return res.status(400).json({ message: 'Please provide name and description' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO subjects (name, description, teacher_id) VALUES (?, ?, ?)',
      [name, description, teacherId]
    );
    res.status(201).json({ id: result.insertId, name, description, teacher_id: teacherId });
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({ message: 'Server error creating subject' });
  }
};

// Add study material (Teacher only)
exports.createMaterial = async (req, res) => {
  const { subjectId } = req.params;
  const { title, description, content_type, content_body, media_url, language } = req.body;

  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied. Teachers only.' });
  }

  if (!title || !description || !content_body) {
    return res.status(400).json({ message: 'Please fill in all required fields' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO materials (subject_id, title, description, content_type, content_body, media_url, language) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [subjectId, title, description, content_type || 'text', content_body, media_url || null, language || 'en']
    );
    res.status(201).json({
      id: result.insertId,
      subject_id: subjectId,
      title,
      description,
      content_type: content_type || 'text',
      content_body,
      media_url: media_url || null,
      language: language || 'en'
    });
  } catch (error) {
    console.error('Error creating material:', error);
    res.status(500).json({ message: 'Server error adding material' });
  }
};

// Update lesson/material reading progress (Student only)
exports.updateProgress = async (req, res) => {
  const { materialId, status } = req.body; // status: 'started' or 'completed'
  const studentId = req.user.id;

  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Access denied. Students only.' });
  }

  if (!materialId || !['started', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid arguments' });
  }

  try {
    // Insert or update progress
    await db.query(
      'INSERT INTO progress (student_id, material_id, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = ?',
      [studentId, materialId, status, status]
    );

    // If status is completed, check if they earn the "Lesson Starter" badge
    if (status === 'completed') {
      const [completedCount] = await db.query(
        'SELECT COUNT(*) as count FROM progress WHERE student_id = ? AND status = "completed"',
        [studentId]
      );

      if (completedCount[0].count === 1) {
        // First lesson completed, award badge
        const [badgeExists] = await db.query(
          'SELECT id FROM user_badges WHERE student_id = ? AND badge_name = ?',
          [studentId, 'Lesson Starter']
        );
        if (badgeExists.length === 0) {
          await db.query(
            'INSERT INTO user_badges (student_id, badge_name, badge_icon) VALUES (?, ?, ?)',
            [studentId, 'Lesson Starter', 'bi bi-rocket-takeoff']
          );
        }
      }
    }

    res.json({ message: 'Progress updated successfully', materialId, status });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ message: 'Server error updating progress' });
  }
};
