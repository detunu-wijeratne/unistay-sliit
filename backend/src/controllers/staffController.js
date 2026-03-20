const Staff = require('../models/Staff');

const getStaff = async (req, res) => {
  try {
    const staff = await Staff.find({ facilityManager: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: staff });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getStaffMember = async (req, res) => {
  try {
    const member = await Staff.findOne({ _id: req.params.id, facilityManager: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Staff member not found' });
    res.json({ success: true, data: member });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const createStaff = async (req, res) => {
  try {
    const member = await Staff.create({ ...req.body, facilityManager: req.user._id });
    res.status(201).json({ success: true, data: member });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

const updateStaff = async (req, res) => {
  try {
    const member = await Staff.findOneAndUpdate(
      { _id: req.params.id, facilityManager: req.user._id },
      req.body, { new: true, runValidators: true }
    );
    if (!member) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: member });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

const deleteStaff = async (req, res) => {
  try {
    const member = await Staff.findOneAndDelete({ _id: req.params.id, facilityManager: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Staff removed' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { getStaff, getStaffMember, createStaff, updateStaff, deleteStaff };