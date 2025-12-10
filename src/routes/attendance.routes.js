const express = require('express');
const router = express.Router();

const userVerification = require('../middlewares/userVerification.middleware');
const requestValidator = require('../middlewares/requestValidator.middleware');
const validator = require('../validations/attendance.validator');

const attendanceController = require('../controllers/attendance.controllers');

router.get('/punch-in', userVerification, attendanceController?.punchIn);
router.get('/punch-out', userVerification, attendanceController.punchOut);
router.get('/get-year', userVerification, requestValidator(validator?.getYear), attendanceController?.getYear);
router.get('/get-month', userVerification, requestValidator(validator?.getMonth), attendanceController?.getMonth);
router.get(
  '/get-monthly-work-summary',
  userVerification,
  requestValidator(validator?.getMonthlyWorkSummary),
  attendanceController?.getMonthlyWorkSummary,
);
router.get(
  '/get-day-wise-work-summary',
  userVerification,
  requestValidator(validator?.getDayWorkSummary),
  attendanceController?.getDayWiseWorkSummary,
);

module.exports = router;
