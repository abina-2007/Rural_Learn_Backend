const express = require('express');
const router = express.Router();
const plannerController = require('../controllers/plannerController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/my-plan', authMiddleware, plannerController.getStudyPlan);
router.post('/toggle-task', authMiddleware, plannerController.toggleTask);

module.exports = router;
