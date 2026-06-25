const express = require('express');
const router = express.Router();
const insightController = require('../controllers/insightController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/alerts', authMiddleware, insightController.getRiskAlerts);
router.put('/alerts/:id/resolve', authMiddleware, insightController.resolveAlert);
router.get('/performance', authMiddleware, insightController.getStudentPerformanceList);
router.post('/sync-student', authMiddleware, insightController.syncStudentProgress);

module.exports = router;
