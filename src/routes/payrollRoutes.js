const express = require('express');
const router = express.Router();
const { generatePayroll, getPayroll, getEmployeePayroll } = require('../controllers/payrollController');
const { protect, adminOnly } = require('../middleware/auth');

// More specific routes first
router.post('/generate', protect, adminOnly, generatePayroll);
router.get('/employee/:employee_id', protect, getEmployeePayroll);
// Generic routes after
router.get('/', protect, adminOnly, getPayroll);

module.exports = router;
