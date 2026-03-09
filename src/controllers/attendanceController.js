const Attendance = require('../models/Attendance');
const Settings = require('../models/Settings');
const Notification = require('../models/Notification');

function getClientIP(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) return forwarded.split(',')[0].trim();
    return req.socket?.remoteAddress || req.ip || '';
}

function normalizeIP(ip) { return ip ? ip.replace(/^::ffff:/, '') : ''; }

function timeToMinutes(t) {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
}

const punchIn = async (req, res, next) => {
    try {
        const { employee_id, date, time } = req.body;

        if (!employee_id || !date || !time) {
            return res.status(400).json({ error: 'employee_id, date, and time are required' });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'date must be in YYYY-MM-DD format' });
        }
        if (!/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({ error: 'time must be in HH:MM format' });
        }
        if (req.user.id !== employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to punch in for this user' });
        }

        const ipSetting = await Settings.findOne({ key: 'office_ip' });
        if (ipSetting && ipSetting.value) {
            const clientIP = normalizeIP(getClientIP(req));
            const officeIP = normalizeIP(ipSetting.value);
            if (clientIP !== officeIP) {
                return res.status(403).json({ error: `Access denied. You must be on the office network to punch in. Your IP: ${clientIP}` });
            }
        }
        const existing = await Attendance.findOne({ employee_id, date });
        if (existing) return res.status(400).json({ error: 'Already punched in today' });
        await Attendance.create({ employee_id, date, punch_in: time });
        res.status(201).json({ message: 'Punched in successfully' });
    } catch (err) { next(err); }
};

const punchOut = async (req, res, next) => {
    try {
        const { employee_id, date, time } = req.body;

        if (!employee_id || !date || !time) {
            return res.status(400).json({ error: 'employee_id, date, and time are required' });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'date must be in YYYY-MM-DD format' });
        }
        if (!/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({ error: 'time must be in HH:MM format' });
        }
        if (req.user.id !== employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to punch out for this user' });
        }

        const ipSetting = await Settings.findOne({ key: 'office_ip' });
        if (ipSetting && ipSetting.value) {
            const clientIP = normalizeIP(getClientIP(req));
            const officeIP = normalizeIP(ipSetting.value);
            if (clientIP !== officeIP) {
                return res.status(403).json({ error: `Access denied. You must be on the office network to punch out. Your IP: ${clientIP}` });
            }
        }
        const record = await Attendance.findOne({ employee_id, date });
        if (!record || record.punch_out) return res.status(400).json({ error: 'No punch-in found or already punched out' });

        const shiftEndSetting = await Settings.findOne({ key: 'shift_end' });
        const shiftStartSetting = await Settings.findOne({ key: 'shift_start' });
        let overtimeHours = 0;
        if (shiftEndSetting && shiftStartSetting && record.punch_in) {
            const shiftMins = timeToMinutes(shiftEndSetting.value) - timeToMinutes(shiftStartSetting.value);
            const workedMins = timeToMinutes(time) - timeToMinutes(record.punch_in);
            const extraMins = workedMins - shiftMins;
            if (extraMins > 0) overtimeHours = Math.round((extraMins / 60) * 100) / 100;
        }

        record.punch_out = time;
        record.overtime_hours = overtimeHours;
        await record.save();
        res.json({ message: 'Punched out successfully', overtime_hours: overtimeHours });
    } catch (err) { next(err); }
};

const getEmployeeAttendance = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view this attendance' });
        }
        const today = new Date().toISOString().split('T')[0];
        const record = await Attendance.findOne({ employee_id: req.params.employee_id, date: today });
        res.json(record || { status: 'Not punched in' });
    } catch (err) { next(err); }
};

const getMonthlyAttendance = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }
        const { month, year } = req.query;
        const now = new Date();
        const m = parseInt(month) || (now.getMonth() + 1);
        const y = parseInt(year) || now.getFullYear();

        // Build date range strings for the month
        const start = `${y}-${String(m).padStart(2, '0')}-01`;
        const lastDay = new Date(y, m, 0).getDate();
        const end = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

        const records = await Attendance.find({
            employee_id: req.params.employee_id,
            date: { $gte: start, $lte: end }
        }).sort({ date: 1 });

        res.json(records);
    } catch (err) { next(err); }
};

const getAllAttendance = async (req, res, next) => {
    try {
        const { date } = req.query;
        let query = {};
        if (date) query.date = date;
        const records = await Attendance.find(query).populate('employee_id', 'name').sort({ date: -1 });
        const flatRecords = records.map(r => ({
            id: r.id,
            employee_id: r.employee_id?._id,
            name: r.employee_id?.name || 'Unknown',
            date: r.date,
            punch_in: r.punch_in,
            punch_out: r.punch_out,
            overtime_hours: r.overtime_hours || 0
        }));
        res.json(flatRecords);
    } catch (err) { next(err); }
};

const sendReminders = async (req, res, next) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const unpunchedOut = await Attendance.find({ date: today, punch_in: { $exists: true }, punch_out: { $exists: false } });
        let count = 0;
        for (const record of unpunchedOut) {
            const existing = await Notification.findOne({ employee_id: record.employee_id, type: 'punch_reminder', created_at: { $gte: new Date(today) } });
            if (!existing) {
                await Notification.create({ employee_id: record.employee_id, message: "Reminder: You haven't punched out today. Please punch out before leaving.", type: 'punch_reminder' });
                count++;
            }
        }
        res.json({ message: `Sent ${count} reminder(s)` });
    } catch (err) { next(err); }
};

module.exports = { punchIn, punchOut, getEmployeeAttendance, getMonthlyAttendance, getAllAttendance, sendReminders };
