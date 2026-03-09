const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const DailyReport = require('../models/DailyReport');
const Notification = require('../models/Notification');

const getDashboardStats = async (req, res, next) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const [totalEmployees, todayAttendance, pendingLeaves, submittedReports, unreadNotif] = await Promise.all([
            Employee.countDocuments({ role: 'employee' }),
            Attendance.countDocuments({ date: today }),
            Leave.countDocuments({ status: 'pending' }),
            DailyReport.countDocuments({ date: today }),
            Notification.countDocuments({ is_read: false })
        ]);
        res.json({ totalEmployees, todayAttendance, pendingLeaves, submittedReports, unreadNotif });
    } catch (err) { next(err); }
};

module.exports = { getDashboardStats };
