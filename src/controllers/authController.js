const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

const generateToken = (id) => {
    return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/login
 * @access  Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await Employee.findOne({ email });
        
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });
        
        const isMatch = bcrypt.compareSync(password, user.password);

        if (isMatch) {
            res.json({ 
                message: 'Login successful', 
                token: generateToken(user._id),
                user: { id: user.id, name: user.name, role: user.role, email: user.email, department: user.department, designation: user.designation } 
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) { 
        next(err); 
    }
};

module.exports = { login };
