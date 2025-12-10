const express = require('express');
const router = express.Router();

const requestValidator = require('../../middlewares/requestValidator.middleware');
const validator = require('../../validations/admin/auth.validator');

const authController = require('../../controllers/admin/auth.controllers');

router.post('/login', requestValidator(validator?.login), authController?.login);
router.post('/register', requestValidator(validator?.register), authController?.register);
router.post('/reset-password', requestValidator(validator?.resetPassword), authController?.resetPassword);
router.post('/forgot-password', requestValidator(validator?.forgotPassword), authController?.forgotPassword);

module.exports = router;
