const express = require('express');
const router = express.Router();
const { getEmployees, createEmployee, deleteEmployee, updateEmployee, changePassword } = require('../controllers/employeeController');
const { protect, adminOnly } = require('../middleware/auth');

router.route('/')
    .get(protect, getEmployees)
    .post(protect, adminOnly, createEmployee);

router.route('/:id')
    .put(protect, adminOnly, updateEmployee)
    .delete(protect, adminOnly, deleteEmployee);

router.post('/:id/change-password', protect, changePassword);

module.exports = router;
