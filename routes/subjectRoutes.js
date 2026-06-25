const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, subjectController.getSubjects);
router.post('/', authMiddleware, subjectController.createSubject);
router.get('/:id', authMiddleware, subjectController.getSubjectById);
router.post('/:subjectId/materials', authMiddleware, subjectController.createMaterial);
router.post('/progress', authMiddleware, subjectController.updateProgress);

module.exports = router;
