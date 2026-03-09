const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const NotificationSchema = new mongoose.Schema({
    employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['leave_approved', 'leave_rejected', 'punch_reminder', 'payroll', 'info'], default: 'info' },
    is_read: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('Notification', NotificationSchema);
