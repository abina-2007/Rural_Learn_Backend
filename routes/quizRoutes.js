const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/attempts/my-attempts', authMiddleware, quizController.getMyAttempts);
router.get('/announcements', authMiddleware, quizController.getAnnouncements);
router.post('/announcements', authMiddleware, quizController.createAnnouncement);

router.get('/:id', authMiddleware, quizController.getQuizById);
router.post('/:id/attempt', authMiddleware, quizController.submitAttempt);
router.post('/subject/:subjectId', authMiddleware, quizController.createQuiz);

module.exports = router;
