const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('MONGODB_URI not found in .env');
    process.exit(1);
}

const Attendance = require('./src/models/Attendance');
const DailyReport = require('./src/models/DailyReport');
const Employee = require('./src/models/Employee');
const Leave = require('./src/models/Leave');
const Notification = require('./src/models/Notification');
const Payroll = require('./src/models/Payroll');

async function clearDB() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB...');

        const attendanceCount = await Attendance.deleteMany({});
        console.log(`Deleted ${attendanceCount.deletedCount} attendance records.`);

        const reportCount = await DailyReport.deleteMany({});
        console.log(`Deleted ${reportCount.deletedCount} daily reports.`);

        const leaveCount = await Leave.deleteMany({});
        console.log(`Deleted ${leaveCount.deletedCount} leave applications.`);

        const notificationCount = await Notification.deleteMany({});
        console.log(`Deleted ${notificationCount.deletedCount} notifications.`);

        const payrollCount = await Payroll.deleteMany({});
        console.log(`Deleted ${payrollCount.deletedCount} payroll records.`);

        const employeeCount = await Employee.deleteMany({ role: { $ne: 'admin' } });
        console.log(`Deleted ${employeeCount.deletedCount} employee accounts (Admins preserved).`);

        console.log('Database cleanup completed successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error cleaning database:', err);
        process.exit(1);
    }
}

clearDB();
