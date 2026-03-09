const Settings = require('../models/Settings');

function getClientIP(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) return forwarded.split(',')[0].trim();
    return req.socket?.remoteAddress || req.ip || '';
}

function normalizeIP(ip) { return ip ? ip.replace(/^::ffff:/, '') : ''; }

const getOfficeIp = async (req, res, next) => {
    try {
        const setting = await Settings.findOne({ key: 'office_ip' });
        res.json({ office_ip: setting ? setting.value : null });
    } catch (err) { next(err); }
};

const setOfficeIp = async (req, res, next) => {
    try {
        const { ip } = req.body;
        if (!ip) return res.status(400).json({ error: 'IP required' });
        await Settings.findOneAndUpdate({ key: 'office_ip' }, { key: 'office_ip', value: ip.trim(), updated_at: new Date() }, { upsert: true });
        res.json({ message: 'IP updated', ip: ip.trim() });
    } catch (err) { next(err); }
};

const autodetectIp = async (req, res, next) => {
    try {
        const detectedIP = normalizeIP(getClientIP(req));
        await Settings.findOneAndUpdate({ key: 'office_ip' }, { key: 'office_ip', value: detectedIP, updated_at: new Date() }, { upsert: true });
        res.json({ message: 'IP auto-detected and saved', ip: detectedIP });
    } catch (err) { next(err); }
};

const removeOfficeIp = async (req, res, next) => {
    try {
        await Settings.findOneAndDelete({ key: 'office_ip' });
        res.json({ message: 'IP restriction removed' });
    } catch (err) { next(err); }
};

const getMyIp = (req, res) => {
    res.json({ ip: normalizeIP(getClientIP(req)) });
};

const getShiftSettings = async (req, res, next) => {
    try {
        const [start, end, otRate, sick, casual, paid] = await Promise.all([
            Settings.findOne({ key: 'shift_start' }),
            Settings.findOne({ key: 'shift_end' }),
            Settings.findOne({ key: 'overtime_rate_per_hour' }),
            Settings.findOne({ key: 'sick_leave_days' }),
            Settings.findOne({ key: 'casual_leave_days' }),
            Settings.findOne({ key: 'paid_leave_days' }),
        ]);
        res.json({
            shift_start: start?.value || '09:00',
            shift_end: end?.value || '18:00',
            overtime_rate_per_hour: otRate?.value || '100',
            sick_leave_days: sick?.value || '12',
            casual_leave_days: casual?.value || '12',
            paid_leave_days: paid?.value || '15'
        });
    } catch (err) { next(err); }
};

const updateShiftSettings = async (req, res, next) => {
    try {
        const { shift_start, shift_end, overtime_rate_per_hour, sick_leave_days, casual_leave_days, paid_leave_days } = req.body;
        const updates = { shift_start, shift_end, overtime_rate_per_hour, sick_leave_days, casual_leave_days, paid_leave_days };
        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) await Settings.findOneAndUpdate({ key }, { key, value: String(value), updated_at: new Date() }, { upsert: true });
        }
        res.json({ message: 'Settings updated' });
    } catch (err) { next(err); }
};

module.exports = { getOfficeIp, setOfficeIp, autodetectIp, removeOfficeIp, getMyIp, getShiftSettings, updateShiftSettings };
