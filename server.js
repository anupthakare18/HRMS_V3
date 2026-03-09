const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Check Node.js version
const nodeVersion = parseInt(process.version.slice(1).split('.')[0]);
if (nodeVersion < 18) {
    console.error('❌ ERROR: Node.js 18.0.0 or higher is required. Current version:', process.version);
    process.exit(1);
}

const { PORT } = require('./src/config/env');
const { connectDB } = require('./src/config/db');
const { errorHandler } = require('./src/middleware/errorHandler');

const Employee = require('./src/models/Employee');
const bcrypt = require('bcryptjs');

// Connect to database
connectDB();

// Seed Default Admin User
Employee.findOne({ role: 'admin' }).then(async (admin) => {
    if (!admin) {
        try {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);
            await Employee.create({ name: 'Admin User', email: 'admin@example.com', password: hashedPassword, role: 'admin', department: 'Management', designation: 'System Admin' });
            console.log('✅ Created default admin: admin@example.com / admin123');
        } catch (err) { console.error('❌ Error creating default admin:', err.message); }
    }
}).catch(console.error);

// Seed Default Settings
const Settings = require('./src/models/Settings');
async function seedSetting(key, value) {
    const exists = await Settings.findOne({ key });
    if (!exists) await Settings.create({ key, value });
}
Settings.findOne({}).then(async () => {
    await seedSetting('shift_start', '09:00');
    await seedSetting('shift_end', '18:00');
    await seedSetting('sick_leave_days', '12');
    await seedSetting('casual_leave_days', '12');
    await seedSetting('paid_leave_days', '15');
    await seedSetting('overtime_rate_per_hour', '100');
}).catch(console.error);


const app = express();

// Security Middlewares
app.use(helmet({
    contentSecurityPolicy: false, // Disabled for serving static files easily initially
}));
app.use(cors());
app.use(bodyParser.json());
app.use(morgan('dev'));
app.set('trust proxy', 1);

// Rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/employees', require('./src/routes/employeeRoutes'));
app.use('/api/attendance', require('./src/routes/attendanceRoutes'));
app.use('/api/leaves', require('./src/routes/leaveRoutes'));
app.use('/api/reports', require('./src/routes/reportRoutes'));
app.use('/api/payroll', require('./src/routes/payrollRoutes'));
app.use('/api/notifications', require('./src/routes/notificationRoutes'));
app.use('/api/settings', require('./src/routes/settingsRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/export', require('./src/routes/exportRoutes'));

// Fallback to index.html for SPA handling
app.get('*', (req, res) => { 
    res.sendFile(path.join(__dirname, 'public', 'index.html')); 
});

// Error Handler Middleware
app.use(errorHandler);

app.listen(PORT, () => { 
    console.log(`✅ Server running on http://localhost:${PORT}`); 
});
