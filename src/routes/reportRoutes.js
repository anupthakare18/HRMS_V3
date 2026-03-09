const express = require('express');
const router = express.Router();
const { submitReport, getReports } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.post('/submit', protect, submitReport);
router.get('/', protect, getReports);

module.exports = router;
