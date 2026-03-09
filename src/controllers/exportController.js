const xlsx = require('xlsx');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const DailyReport = require('../models/DailyReport');
const Payroll = require('../models/Payroll');

const exportData = async (req, res, next) => {
    try {
        const type = req.params.type;
        let rows = [], filename = '';
        if (type === 'attendance') {
            const records = await Attendance.find().populate('employee_id', 'name');
            rows = records.map(r => ({ Date: r.date, Employee: r.employee_id?.name || 'Unknown', 'Punch In': r.punch_in, 'Punch Out': r.punch_out, 'Overtime Hours': r.overtime_hours || 0 }));
            filename = 'attendance_report.xlsx';
        } else if (type === 'leaves') {
            const leaves = await Leave.find().populate('employee_id', 'name');
            rows = leaves.map(l => ({ Employee: l.employee_id?.name || 'Unknown', Type: l.leave_type, From: l.start_date, To: l.end_date, Status: l.status, Reason: l.reason }));
            filename = 'leave_report.xlsx';
        } else if (type === 'reports') {
            const reports = await DailyReport.find().populate('employee_id', 'name');
            rows = reports.map(r => ({ Date: r.date, Employee: r.employee_id?.name || 'Unknown', 'Work Summary': r.work_summary, Notes: r.notes }));
            filename = 'work_reports.xlsx';
        } else if (type === 'payroll') {
            const records = await Payroll.find().populate('employee_id', 'name department');
            rows = records.map(r => ({ Employee: r.employee_id?.name || 'Unknown', Department: r.employee_id?.department || '-', Month: r.month, Year: r.year, 'Base Salary': r.base_salary, 'Present Days': r.present_days, 'Leave Days': r.leave_days, 'Absent Days': r.absent_days, 'Overtime Hours': r.overtime_hours, 'Overtime Pay': r.overtime_pay, 'Deductions': r.deductions, 'Net Salary': r.net_salary }));
            filename = 'payroll_report.xlsx';
        } else {
            return res.status(400).json({ error: 'Invalid export type' });
        }
        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(rows);

        if (rows.length > 0) {
            // Auto size columns based on maximum content length (header vs data)
            const keys = Object.keys(rows[0]);
            const colWidths = keys.map(key => {
                let maxLen = Math.max(
                    key.length,
                    ...rows.map(r => r[key] ? r[key].toString().split('\n').reduce((a, b) => Math.max(a, b.length), 0) : 0)
                );
                
                // Specific overrides for long-text columns
                if (key === 'Work Summary' || key === 'Notes' || key === 'Reason') {
                    maxLen = Math.max(maxLen, 40); // Minimum 40 chars for descriptions
                } else if (key === 'Employee') {
                    maxLen = Math.max(maxLen, 20);
                } else {
                    maxLen = Math.max(maxLen, 12);
                }

                return { wch: Math.min(maxLen + 5, 80) }; // Extra padding, max 80 width
            });
            ws['!cols'] = colWidths;
        }

        xlsx.utils.book_append_sheet(wb, ws, 'Sheet1');
        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) { next(error); }
};

module.exports = { exportData };
