const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  facilityManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  firstName:    { type: String, required: true, trim: true },
  lastName:     { type: String, required: true, trim: true },
  email:        { type: String, required: true, trim: true },
  phone:        { type: String, required: true },
  nic:          { type: String, required: true },
  role:         { type: String, enum: ['cleaner','plumber','electrician','maintenance','laundry','security','other'], required: true },
  status:       { type: String, enum: ['active','on_leave','inactive'], default: 'active' },
  address:      { type: String },
  emergencyContact: { name: String, phone: String, relation: String },
  joinDate:     { type: Date, default: Date.now },
  avatar:       { type: String, default: '' },
  notes:        { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);