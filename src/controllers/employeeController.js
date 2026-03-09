const bcrypt = require('bcryptjs');
const Employee = require('../models/Employee');

const getEmployees = async (req, res, next) => {
    try {
        const isAdmin = req.user.role === 'admin';
        const fields = isAdmin ? '-password' : '-password -base_salary';
        const employees = await Employee.find().select(fields).sort({ created_at: -1 });
        res.json(employees);
    } catch (err) { next(err); }
};

const createEmployee = async (req, res, next) => {
    try {
        const { name, email, password, role, department, designation, base_salary } = req.body;
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);
        const newEmployee = await Employee.create({ name, email, password: hash, role, department, designation: designation || 'Employee', base_salary: base_salary || 0 });
        res.status(201).json({ id: newEmployee.id, message: 'Employee created successfully' });
    } catch (err) {
        if (err.code === 11000) return res.status(400).json({ error: 'Email already exists' });
        next(err);
    }
};

const deleteEmployee = async (req, res, next) => {
    try {
        const deleted = await Employee.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Employee not found' });
        res.json({ message: 'Employee deleted' });
    } catch (err) { next(err); }
};

const updateEmployee = async (req, res, next) => {
    try {
        const { name, department, designation, role, base_salary } = req.body;
        await Employee.findByIdAndUpdate(req.params.id, { name, department, designation, role, base_salary });
        res.json({ message: 'Employee updated' });
    } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
    try {
        const { current_password, new_password } = req.body;
        
        if(req.user.id !== req.params.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to change this password' });
        }

        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        
        const isMatch = bcrypt.compareSync(current_password, employee.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }
        
        if (new_password.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
        
        const hash = bcrypt.hashSync(new_password, bcrypt.genSaltSync(10));
        await Employee.findByIdAndUpdate(req.params.id, { password: hash });
        
        res.json({ message: 'Password changed successfully' });
    } catch (err) { next(err); }
};

module.exports = { getEmployees, createEmployee, deleteEmployee, updateEmployee, changePassword };
