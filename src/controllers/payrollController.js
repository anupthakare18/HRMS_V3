const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Notification = require('../models/Notification');
const Settings = require('../models/Settings');

const generatePayroll = async (req, res, next) => {
    try {
        const { month, year, total_working_days } = req.body;
        const employees = await Employee.find({ role: 'employee' });
        const otRateSetting = await Settings.findOne({ key: 'overtime_rate_per_hour' });
        const otRate = parseFloat(otRateSetting?.value || '100');

        const yearStr = year.toString();
        const monthStr = month.toString().padStart(2, '0');
        const datePrefix = `${yearStr}-${monthStr}`;

        const results = [];
        for (const emp of employees) {
            const attendanceRecords = await Attendance.find({
                employee_id: emp._id,
                date: { $regex: `^${datePrefix}` }
            });
            const approvedLeaves = await Leave.find({
                employee_id: emp._id,
                status: 'approved',
                $or: [
                    { start_date: { $regex: `^${datePrefix}` } },
                    { end_date: { $regex: `^${datePrefix}` } }
                ]
            });
            const present_days = attendanceRecords.filter(r => r.punch_in).length;
            let leave_days = 0;
            for (const l of approvedLeaves) {
                const s = new Date(l.start_date), e = new Date(l.end_date);
                leave_days += Math.ceil((e - s) / (1000 * 60 * 60 * 24)) + 1;
            }
            const totalWorkingDays = total_working_days || 26;
            const absent_days = Math.max(0, totalWorkingDays - present_days - leave_days);
            const overtime_hours = attendanceRecords.reduce((sum, r) => sum + (r.overtime_hours || 0), 0);
            const dailyRate = emp.base_salary / totalWorkingDays;
            const deductions = absent_days * dailyRate;
            const overtime_pay = overtime_hours * otRate;
            const net_salary = Math.max(0, emp.base_salary - deductions + overtime_pay);

            await Payroll.findOneAndUpdate(
                { employee_id: emp._id, month, year },
                { employee_id: emp._id, month, year, base_salary: emp.base_salary, total_working_days: totalWorkingDays, present_days, leave_days, absent_days, overtime_hours: Math.round(overtime_hours * 100) / 100, overtime_pay: Math.round(overtime_pay), deductions: Math.round(deductions), net_salary: Math.round(net_salary), generated_at: new Date() },
                { upsert: true, new: true }
            );

            await Notification.findOneAndUpdate(
                { employee_id: emp._id, type: 'payroll', message: { $regex: `${monthStr}/${yearStr}` } },
                { employee_id: emp._id, message: `Your payslip for ${monthStr}/${yearStr} is ready. Net Salary: ₹${Math.round(net_salary).toLocaleString()}`, type: 'payroll', is_read: false, created_at: new Date() },
                { upsert: true }
            );
            results.push({ name: emp.name, net_salary: Math.round(net_salary) });
        }
        res.json({ message: `Payroll generated for ${results.length} employees`, results });
    } catch (err) { next(err); }
};

const getPayroll = async (req, res, next) => {
    try {
        const { month, year } = req.query;
        let query = {};
        if (month) query.month = parseInt(month);
        if (year) query.year = parseInt(year);
        
        const records = await Payroll.find(query).populate('employee_id', 'name department').sort({ generated_at: -1 });
        const flat = records.map(r => ({
            id: r.id,
            employee_id: r.employee_id?._id,
            name: r.employee_id?.name || 'Unknown',
            department: r.employee_id?.department || '-',
            month: r.month, year: r.year,
            base_salary: r.base_salary,
            total_working_days: r.total_working_days,
            present_days: r.present_days,
            leave_days: r.leave_days,
            absent_days: r.absent_days,
            overtime_hours: r.overtime_hours,
            overtime_pay: r.overtime_pay,
            deductions: r.deductions,
            net_salary: r.net_salary,
            generated_at: r.generated_at
        }));
        res.json(flat);
    } catch (err) { next(err); }
};

const getEmployeePayroll = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view this payroll' });
        }

        const records = await Payroll.find({ employee_id: req.params.employee_id }).sort({ year: -1, month: -1 });
        res.json(records);
    } catch (err) { next(err); }
};

module.exports = { generatePayroll, getPayroll, getEmployeePayroll };
