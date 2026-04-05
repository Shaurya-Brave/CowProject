const express = require('express');
const feedingController = require('../controllers/feedingController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', authMiddleware, requireRole('admin'), feedingController.createFeedingLog);
router.get('/:cowId', authMiddleware, feedingController.getFeedingByCowId);

module.exports = router;
