const Notification = require('../models/Notification');

const getNotifications = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to view these notifications' });
        }

        const notifications = await Notification.find({ employee_id: req.params.employee_id }).sort({ created_at: -1 }).limit(50);
        const unread = notifications.filter(n => !n.is_read).length;
        res.json({ notifications, unread });
    } catch (err) { next(err); }
};

const markAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findById(req.params.id);
        
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        
        if (req.user.id !== notification.employee_id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }

        notification.is_read = true;
        await notification.save();
        res.json({ message: 'Marked as read' });
    } catch (err) { next(err); }
};

const markAllAsRead = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.employee_id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await Notification.updateMany({ employee_id: req.params.employee_id, is_read: false }, { is_read: true });
        res.json({ message: 'All marked as read' });
    } catch (err) { next(err); }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
