const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const AttendanceSchema = new mongoose.Schema({
    employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    date: { type: String, required: true },
    punch_in: { type: String },
    punch_out: { type: String },
    overtime_hours: { type: Number, default: 0 }
}, { toJSON: toJSONOptions });

AttendanceSchema.index({ employee_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
