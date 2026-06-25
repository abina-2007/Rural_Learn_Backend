const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.register = async (req, res) => {
  const { name, email, password, role, language } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please fill in all required fields' });
  }

  try {
    // Check if user already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role, language) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role, language || 'en']
    );

    const userId = result.insertId;

    // If student, create a default empty study plan
    if (role === 'student') {
      await db.query(
        'INSERT INTO study_plans (student_id, daily_tasks, revision_schedule, practice_quizzes) VALUES (?, ?, ?, ?)',
        [userId, JSON.stringify([]), JSON.stringify([]), JSON.stringify([])]
      );
      
      // Auto-give "Lesson Starter" badge when they complete their first reading, let's pre-insert a "Newbie" or check later
    }

    // Create JWT
    const token = jwt.sign(
      { id: userId, name, email, role },
      process.env.JWT_SECRET || 'rurallearn_jwt_secret_key_2026',
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: { id: userId, name, email, role, language: language || 'en', streak_count: 0 }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update streak if student
    let finalStreak = user.streak_count;
    if (user.role === 'student') {
      const today = new Date().toISOString().split('T')[0];
      
      if (!user.last_active_date) {
        finalStreak = 1;
      } else {
        const lastActive = new Date(user.last_active_date);
        const currentDate = new Date(today);
        
        // Calculate difference in days
        const diffTime = Math.abs(currentDate - lastActive);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          finalStreak += 1;
        } else if (diffDays > 1) {
          finalStreak = 1; // reset streak
        }
        // If diffDays is 0 (same day), streak remains the same
      }

      await db.query(
        'UPDATE users SET streak_count = ?, last_active_date = ? WHERE id = ?',
        [finalStreak, today, user.id]
      );

      // Check if user should get Streak Explorer badge (3-day streak)
      if (finalStreak >= 3) {
        const [badgeExists] = await db.query(
          'SELECT id FROM user_badges WHERE student_id = ? AND badge_name = ?',
          [user.id, 'Streak Explorer']
        );
        if (badgeExists.length === 0) {
          await db.query(
            'INSERT INTO user_badges (student_id, badge_name, badge_icon) VALUES (?, ?, ?)',
            [user.id, 'Streak Explorer', 'bi bi-fire']
          );
        }
      }
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'rurallearn_jwt_secret_key_2026',
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        language: user.language,
        streak_count: finalStreak
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, language, streak_count FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching user details' });
  }
};

exports.updateLanguage = async (req, res) => {
  const { language } = req.body;
  if (!language || !['en', 'regional'].includes(language)) {
    return res.status(400).json({ message: 'Invalid language selection' });
  }
  try {
    await db.query('UPDATE users SET language = ? WHERE id = ?', [language, req.user.id]);
    res.json({ message: 'Language updated successfully', language });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating language' });
  }
};
