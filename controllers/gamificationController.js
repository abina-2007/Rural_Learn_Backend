const db = require('../config/db');

// Fetch student's streak count and badges list
exports.getMyStats = async (req, res) => {
  const studentId = req.user.id;

  try {
    // 1. Get streak from user details
    const [userRes] = await db.query('SELECT streak_count FROM users WHERE id = ?', [studentId]);
    if (userRes.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    const streak = userRes[0].streak_count;

    // 2. Get badges list
    const [badges] = await db.query(
      'SELECT badge_name, badge_icon, earned_at FROM user_badges WHERE student_id = ? ORDER BY earned_at DESC',
      [studentId]
    );

    res.json({
      streak,
      badges
    });
  } catch (error) {
    console.error('Error fetching gamification stats:', error);
    res.status(500).json({ message: 'Server error fetching student stats' });
  }
};
