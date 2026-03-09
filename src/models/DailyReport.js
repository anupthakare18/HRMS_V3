const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const DailyReportSchema = new mongoose.Schema({
    employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    date: { type: String, required: true },
    work_summary: { type: String, required: true },
    notes: { type: String },
    created_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('DailyReport', DailyReportSchema);
