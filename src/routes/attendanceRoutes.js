const express = require('express');
const router = express.Router();
const { punchIn, punchOut, getEmployeeAttendance, getMonthlyAttendance, getAllAttendance, sendReminders } = require('../controllers/attendanceController');
const { protect, adminOnly } = require('../middleware/auth');

// More specific routes first
router.post('/punch-in', protect, punchIn);
router.post('/punch-out', protect, punchOut);
router.post('/send-reminders', protect, adminOnly, sendReminders);
// Generic routes after
router.get('/', protect, adminOnly, getAllAttendance);
router.get('/:employee_id/monthly', protect, getMonthlyAttendance);
router.get('/:employee_id', protect, getEmployeeAttendance);

module.exports = router;
