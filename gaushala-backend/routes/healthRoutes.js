const express = require('express');
const healthController = require('../controllers/healthController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', authMiddleware, requireRole('admin'), healthController.createHealthRecord);
router.get('/:cowId', authMiddleware, healthController.getHealthByCowId);

module.exports = router;
