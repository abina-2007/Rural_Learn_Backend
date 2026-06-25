const express = require('express');
const router = express.Router();
const doubtController = require('../controllers/doubtController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, doubtController.getDoubts);
router.post('/', authMiddleware, doubtController.askDoubt);
router.put('/:id/answer', authMiddleware, doubtController.answerDoubt);

module.exports = router;
