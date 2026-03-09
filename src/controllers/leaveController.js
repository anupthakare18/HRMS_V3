const Leave = require('../models/Leave');
const Settings = require('../models/Settings');
const Notification = require('../models/Notification');

const applyLeave = async (req, res, next) => {
    try {
        const { employee_id, leave_type, start_date, end_date, reason } = req.body;
        
        if (req.user.id !== employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to apply leave for this user' });
        }

        // Check for overlapping pending/approved leaves
        const overlap = await Leave.findOne({
            employee_id,
            status: { $in: ['pending', 'approved'] },
            $or: [
                { start_date: { $lte: end_date }, end_date: { $gte: start_date } }
            ]
        });
        if (overlap) {
            return res.status(400).json({ error: 'You already have a leave request overlapping these dates' });
        }

        await Leave.create({ employee_id, leave_type, start_date, end_date, reason });
        res.status(201).json({ message: 'Leave applied successfully' });
    } catch (err) { next(err); }
};

const getLeaveHistory = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view this leave history' });
        }

        const leaves = await Leave.find({ employee_id: req.params.employee_id }).sort({ created_at: -1 });
        res.json(leaves);
    } catch (err) { next(err); }
};

const getLeaveBalance = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view this leave balance' });
        }

        const year = new Date().getFullYear().toString();
        const [sickSetting, casualSetting, paidSetting] = await Promise.all([
            Settings.findOne({ key: 'sick_leave_days' }),
            Settings.findOne({ key: 'casual_leave_days' }),
            Settings.findOne({ key: 'paid_leave_days' })
        ]);
        const allocated = {
            Sick: parseInt(sickSetting?.value || '12'),
            Casual: parseInt(casualSetting?.value || '12'),
            Paid: parseInt(paidSetting?.value || '15')
        };
        const leaves = await Leave.find({ employee_id: req.params.employee_id, status: 'approved' });
        const used = { Sick: 0, Casual: 0, Paid: 0 };
        for (const leave of leaves) {
            const leaveYear = new Date(leave.start_date).getFullYear().toString();
            if (leaveYear !== year) continue;
            const start = new Date(leave.start_date);
            const end = new Date(leave.end_date);
            const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
            if (used[leave.leave_type] !== undefined) used[leave.leave_type] += days;
        }
        res.json({
            year,
            allocated,
            used,
            remaining: {
                Sick: Math.max(0, allocated.Sick - used.Sick),
                Casual: Math.max(0, allocated.Casual - used.Casual),
                Paid: Math.max(0, allocated.Paid - used.Paid)
            }
        });
    } catch (err) { next(err); }
};

const getAllLeaves = async (req, res, next) => {
    try {
        const leaves = await Leave.find().populate('employee_id', 'name').sort({ created_at: -1 });
        const flatLeaves = leaves.map(l => ({
            id: l.id,
            employee_id: l.employee_id?._id,
            name: l.employee_id?.name || 'Unknown',
            leave_type: l.leave_type,
            start_date: l.start_date,
            end_date: l.end_date,
            reason: l.reason,
            status: l.status,
            created_at: l.created_at
        }));
        res.json(flatLeaves);
    } catch (err) { next(err); }
};

const updateLeaveStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const leave = await Leave.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!leave) return res.status(404).json({ error: 'Leave not found' });
        
        const msgMap = { approved: 'Your leave request has been approved! ✅', rejected: 'Your leave request has been rejected. ❌' };
        if (msgMap[status]) {
            await Notification.create({
                employee_id: leave.employee_id,
                message: `${msgMap[status]} (${leave.leave_type} leave: ${leave.start_date} to ${leave.end_date})`,
                type: status === 'approved' ? 'leave_approved' : 'leave_rejected'
            });
        }
        res.json({ message: `Leave ${status}` });
    } catch (err) { next(err); }
};

module.exports = { applyLeave, getLeaveHistory, getLeaveBalance, getAllLeaves, updateLeaveStatus };
