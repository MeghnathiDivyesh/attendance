const express = require('express');
const router = express.Router();

const requestValidator = require('../../middlewares/requestValidator.middleware');
const validator = require('../../validations/admin/attendance.validator');

const adminVerification = require('../../middlewares/adminVerification.middleware');
const attendanceController = require('../../controllers/admin/attendance.controllers');

router.get('/list', adminVerification, requestValidator(validator?.list), attendanceController?.list);
router.get(
  '/get-monthly-work-summary',
  adminVerification,
  requestValidator(validator?.getMonthlyWorkSummary),
  attendanceController?.getMonthlyWorkSummary,
);
router.get(
  '/get-user-day-wise-work-summary',
  adminVerification,
  requestValidator(validator?.getDayWorkSummary),
  attendanceController?.getDayWiseWorkSummary,
);

module.exports = router;
