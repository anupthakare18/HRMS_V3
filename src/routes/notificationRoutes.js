const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

// More specific routes first
router.put('/read-all/:employee_id', protect, markAllAsRead);
router.put('/:id/read', protect, markAsRead);
// Generic routes after
router.get('/:employee_id', protect, getNotifications);

module.exports = router;
