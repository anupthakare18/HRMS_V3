const express = require('express');
const router = express.Router();
const { applyLeave, getLeaveHistory, getLeaveBalance, getAllLeaves, updateLeaveStatus } = require('../controllers/leaveController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/apply', protect, applyLeave);
router.get('/history/:employee_id', protect, getLeaveHistory);
router.get('/balance/:employee_id', protect, getLeaveBalance);
router.get('/', protect, adminOnly, getAllLeaves);
router.put('/:id', protect, adminOnly, updateLeaveStatus);

module.exports = router;
