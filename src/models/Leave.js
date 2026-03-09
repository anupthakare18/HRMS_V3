const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const LeaveSchema = new mongoose.Schema({
    employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    leave_type: { type: String, required: true },
    start_date: { type: String, required: true },
    end_date: { type: String, required: true },
    reason: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    created_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('Leave', LeaveSchema);
