const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const EmployeeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'employee'], required: true },
    department: { type: String },
    designation: { type: String, default: 'Employee' },
    base_salary: { type: Number, default: 0 },
    created_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('Employee', EmployeeSchema);
