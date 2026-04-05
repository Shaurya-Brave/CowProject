const express = require('express');
const cowController = require('../controllers/cowController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

// Read: any authenticated user (admin or viewer)
router.get('/', authMiddleware, cowController.getCows);
router.get('/:id', authMiddleware, cowController.getCowById);

// Write: admin only
router.post('/', authMiddleware, requireRole('admin'), cowController.createCow);
router.put('/:id', authMiddleware, requireRole('admin'), cowController.updateCow);
router.delete('/:id', authMiddleware, requireRole('admin'), cowController.deleteCow);

module.exports = router;
