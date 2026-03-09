const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const PayrollSchema = new mongoose.Schema({
    employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    base_salary: { type: Number, required: true },
    total_working_days: { type: Number, default: 26 },
    present_days: { type: Number, default: 0 },
    leave_days: { type: Number, default: 0 },
    absent_days: { type: Number, default: 0 },
    overtime_hours: { type: Number, default: 0 },
    overtime_pay: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    net_salary: { type: Number, default: 0 },
    generated_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('Payroll', PayrollSchema);
