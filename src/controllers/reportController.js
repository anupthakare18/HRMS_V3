const DailyReport = require('../models/DailyReport');

const submitReport = async (req, res, next) => {
    try {
        const { employee_id, date, work_summary, notes } = req.body;

        if (req.user.id !== employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to submit report for this user' });
        }

        await DailyReport.create({ employee_id, date, work_summary, notes });
        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (err) { next(err); }
};

const getReports = async (req, res, next) => {
    try {
        const { date, employee_id } = req.query;
        let query = {};
        if (date) query.date = date;
        
        // Ensure non-admin users can only view their own reports
        if (req.user.role !== 'admin') {
            query.employee_id = req.user.id;
        } else if (employee_id) {
            query.employee_id = employee_id;
        }

        const reports = await DailyReport.find(query).populate('employee_id', 'name').sort({ date: -1 });
        const flatReports = reports.map(r => ({
            id: r.id,
            employee_id: r.employee_id?._id,
            name: r.employee_id?.name || 'Unknown',
            date: r.date,
            work_summary: r.work_summary,
            notes: r.notes,
            created_at: r.created_at
        }));
        res.json(flatReports);
    } catch (err) { next(err); }
};

module.exports = { submitReport, getReports };
