const mongoose = require('mongoose');
const { toJSONOptions } = require('../config/db');

const SettingsSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
    updated_at: { type: Date, default: Date.now }
}, { toJSON: toJSONOptions });

module.exports = mongoose.model('Settings', SettingsSchema);
