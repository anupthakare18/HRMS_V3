const express = require('express');
const router = express.Router();
const { getOfficeIp, setOfficeIp, autodetectIp, removeOfficeIp, getMyIp, getShiftSettings, updateShiftSettings } = require('../controllers/settingsController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/ip', protect, adminOnly, getOfficeIp);
router.post('/ip', protect, adminOnly, setOfficeIp);
router.post('/ip/autodetect', protect, adminOnly, autodetectIp);
router.delete('/ip', protect, adminOnly, removeOfficeIp);
router.get('/myip', getMyIp);

router.get('/shift', protect, adminOnly, getShiftSettings);
router.post('/shift', protect, adminOnly, updateShiftSettings);

module.exports = router;
