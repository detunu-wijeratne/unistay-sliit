const express = require('express');
const router = express.Router();
const { getStaff, getStaffMember, createStaff, updateStaff, deleteStaff } = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',    protect, authorize('facility'), getStaff);
router.get('/:id', protect, authorize('facility'), getStaffMember);
router.post('/',   protect, authorize('facility'), createStaff);
router.put('/:id', protect, authorize('facility'), updateStaff);
router.delete('/:id', protect, authorize('facility'), deleteStaff);

module.exports = router;