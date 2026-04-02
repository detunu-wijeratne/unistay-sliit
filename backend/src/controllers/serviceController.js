const ServiceRequest = require('../models/ServiceRequest');
const Staff = require('../models/Staff');
const nodemailer = require('nodemailer');

// ─── Email Transporter ───────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Send Assignment Email ───────────────────────────────────────────────────
const sendAssignmentEmail = async (staffEmail, staffName, request) => {
  const now = new Date();
  const assignedDate = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const assignedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

  await transporter.sendMail({
    from: `"Facility Management" <${process.env.EMAIL_USER}>`,
    to: staffEmail,
    subject: `New Job Assigned: ${request.title}`,
    text: `
Dear ${staffName},

You have been assigned a new service job. Please find the details below:

  Job Title    : ${request.title}
  Type         : ${request.type}
  Priority     : ${request.priority}
  Requested by : ${request.student?.firstName || ''} ${request.student?.lastName || ''}
  Date Assigned: ${assignedDate}
  Time Assigned: ${assignedTime}

Please log in to the system to view full details and update the job status once completed.

Thank you,
Facility Management Team
    `.trim(),
  });
};

// ─── Create Request ──────────────────────────────────────────────────────────
const createRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.create({
      ...req.body,
      student: req.user._id,
    });
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─── Get My Requests (Student) ───────────────────────────────────────────────
const getMyRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({ student: req.user._id })
      .populate('assignedTo', 'firstName lastName')
      .sort('-createdAt');
    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get All Requests (Facility Manager) ─────────────────────────────────────
const getAllRequests = async (req, res) => {
  try {
    const { status, type } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    const requests = await ServiceRequest.find(filter)
      .populate('student', 'firstName lastName phone')
      .populate('assignedTo', 'firstName lastName')
      .sort('-createdAt');

    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update Request Status (+ Email on Assign) ───────────────────────────────
const updateRequestStatus = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.body.status === 'completed') updates.completedAt = new Date();

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).populate('student', 'firstName lastName');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    //Email — Send if status is 'assigned' and assignedTo is present.
    if (req.body.status === 'assigned' && req.body.assignedTo) {
      try {
        const staff = await Staff.findById(req.body.assignedTo);
        if (staff?.email) {
          await sendAssignmentEmail(
            staff.email,
            `${staff.firstName} ${staff.lastName}`,
            request
          );
          console.log(`Email sent to ${staff.email}`);
        }
      } catch (emailError) {
        console.error('Email send failed:', emailError.message);
      }
    }

    res.json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─── Cancel Request (Student) ────────────────────────────────────────────────
const cancelRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findOneAndUpdate(
      { _id: req.params.id, student: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Delete Request ──────────────────────────────────────────────────────────
const deleteRequest = async (req, res) => {
  try {
    const request = await ServiceRequest.findByIdAndDelete(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, message: 'Request deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  updateRequestStatus,
  cancelRequest,
  deleteRequest,
};