const db = require('../config/db');

// Get or generate student's personalized study plan
exports.getStudyPlan = async (req, res) => {
  const studentId = req.user.id;

  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Access denied. Students only.' });
  }

  try {
    // 1. Fetch current study plan from db
    const [plans] = await db.query('SELECT * FROM study_plans WHERE student_id = ?', [studentId]);
    
    // If plan doesn't exist, we will create one below. If it exists, let's also regenerate it
    // dynamically based on the student's current status so they always get up-to-date plans.
    
    // 2. Fetch student's progress and completed materials
    const [completedRes] = await db.query(
      'SELECT material_id FROM progress WHERE student_id = ? AND status = "completed"',
      [studentId]
    );
    const completedIds = completedRes.map(row => row.material_id);

    // Get uncompleted materials to suggest as Daily Tasks
    let uncompletedMaterials = [];
    if (completedIds.length > 0) {
      const [materials] = await db.query(
        `SELECT m.id, m.title, m.subject_id, s.name as subject_name 
         FROM materials m 
         JOIN subjects s ON m.subject_id = s.id 
         WHERE m.id NOT IN (${completedIds.join(',')}) 
         LIMIT 2`
      );
      uncompletedMaterials = materials;
    } else {
      const [materials] = await db.query(
        `SELECT m.id, m.title, m.subject_id, s.name as subject_name 
         FROM materials m 
         JOIN subjects s ON m.subject_id = s.id 
         LIMIT 2`
      );
      uncompletedMaterials = materials;
    }

    // 3. Fetch quiz attempts to find weak topics (score < 60%)
    // Let's find quizzes where student attempted and scored low, or quizzes that haven't been attempted yet in their subjects
    const [attempts] = await db.query(
      `SELECT qa.quiz_id, qa.score, qa.max_score, q.title as quiz_title, q.subject_id, s.name as subject_name
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       JOIN subjects s ON q.subject_id = s.id
       WHERE qa.student_id = ?`,
      [studentId]
    );

    // Group attempts by quiz to find the highest score
    const quizHighestScores = {};
    attempts.forEach(att => {
      const percentage = (att.score / att.max_score) * 100;
      if (!quizHighestScores[att.quiz_id] || percentage > quizHighestScores[att.quiz_id].percentage) {
        quizHighestScores[att.quiz_id] = {
          quizId: att.quiz_id,
          title: att.quiz_title,
          subjectId: att.subject_id,
          subjectName: att.subject_name,
          percentage
        };
      }
    });

    const weakTopics = [];
    const practiceQuizzes = [];
    const revisionSchedule = [];

    // Identify weak topics (highest score < 60%)
    Object.values(quizHighestScores).forEach(q => {
      if (q.percentage < 60) {
        weakTopics.push({
          subjectId: q.subjectId,
          subjectName: q.subjectName,
          reason: `Low quiz score (${Math.round(q.percentage)}%)`
        });

        // Recommend revising materials in that subject
        revisionSchedule.push({
          title: `Revise ${q.subjectName} concepts`,
          subjectId: q.subjectId,
          reason: 'Score was below 60% on last quiz attempt'
        });

        // Recommend retrying the quiz for practice
        practiceQuizzes.push({
          title: `Practice: ${q.title}`,
          quizId: q.quizId,
          subjectName: q.subjectName
        });
      }
    });

    // If there are no weak topics, recommend standard practice quizzes that haven't been completed yet
    if (practiceQuizzes.length === 0) {
      const attemptedQuizIds = Object.keys(quizHighestScores);
      let queryStr = 'SELECT q.id, q.title, s.name as subject_name FROM quizzes q JOIN subjects s ON q.subject_id = s.id';
      if (attemptedQuizIds.length > 0) {
        queryStr += ` WHERE q.id NOT IN (${attemptedQuizIds.join(',')})`;
      }
      queryStr += ' LIMIT 2';
      
      const [newQuizzes] = await db.query(queryStr);
      newQuizzes.forEach(nq => {
        practiceQuizzes.push({
          title: `Practice: ${nq.title}`,
          quizId: nq.id,
          subjectName: nq.subject_name
        });
      });
    }

    // 4. Generate daily tasks list
    const [user] = await db.query('SELECT streak_count FROM users WHERE id = ?', [studentId]);
    const streak = user[0]?.streak_count || 0;

    const dailyTasks = [];
    // Dynamic motivational tasks based on streak
    if (streak > 0) {
      dailyTasks.push({
        title: `🔥 Maintain your ${streak}-day active streak! Complete today's readings.`,
        type: 'motivation',
        completed: false
      });
    } else {
      dailyTasks.push({
        title: '🌱 Start your learning streak today! Complete a task.',
        type: 'motivation',
        completed: false
      });
    }

    // Add uncompleted materials to daily tasks
    uncompletedMaterials.forEach(m => {
      dailyTasks.push({
        title: `Read: ${m.title} (${m.subject_name})`,
        type: 'material',
        targetId: m.id,
        completed: false
      });
    });

    // Save/update generated plan in database
    const dailyTasksJSON = JSON.stringify(dailyTasks);
    const revisionScheduleJSON = JSON.stringify(revisionSchedule);
    const practiceQuizzesJSON = JSON.stringify(practiceQuizzes);

    if (plans.length === 0) {
      await db.query(
        'INSERT INTO study_plans (student_id, daily_tasks, revision_schedule, practice_quizzes) VALUES (?, ?, ?, ?)',
        [studentId, dailyTasksJSON, revisionScheduleJSON, practiceQuizzesJSON]
      );
    } else {
      await db.query(
        'UPDATE study_plans SET daily_tasks = ?, revision_schedule = ?, practice_quizzes = ? WHERE student_id = ?',
        [dailyTasksJSON, revisionScheduleJSON, practiceQuizzesJSON, studentId]
      );
    }

    res.json({
      studentId,
      daily_tasks: dailyTasks,
      revision_schedule: revisionSchedule,
      practice_quizzes: practiceQuizzes,
      updated_at: new Date()
    });
  } catch (error) {
    console.error('Error generating study plan:', error);
    res.status(500).json({ message: 'Server error generating study plan' });
  }
};

// Toggle a task in the study plan as completed
exports.toggleTask = async (req, res) => {
  const studentId = req.user.id;
  const { taskTitle } = req.body;

  if (!taskTitle) {
    return res.status(400).json({ message: 'Please provide taskTitle' });
  }

  try {
    const [plans] = await db.query('SELECT daily_tasks, revision_schedule, practice_quizzes FROM study_plans WHERE student_id = ?', [studentId]);
    if (plans.length === 0) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    let dailyTasks = plans[0].daily_tasks || [];
    
    // Toggle completed state
    dailyTasks = dailyTasks.map(task => {
      if (task.title === taskTitle) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    await db.query(
      'UPDATE study_plans SET daily_tasks = ? WHERE student_id = ?',
      [JSON.stringify(dailyTasks), studentId]
    );

    res.json({ message: 'Task toggled successfully', daily_tasks: dailyTasks });
  } catch (error) {
    console.error('Error toggling study plan task:', error);
    res.status(500).json({ message: 'Server error updating task status' });
  }
};
