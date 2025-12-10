const express = require('express');
const router = express.Router();

const requestValidator = require('../middlewares/requestValidator.middleware');
const validator = require('../validations/auth.validator');

const authController = require('../controllers/auth.controllers');

router.post('/login', requestValidator(validator?.login), authController?.login);
router.post('/register', requestValidator(validator?.register), authController?.register);
router.post('/forgot-password', requestValidator(validator?.forgotPassword), authController?.forgotPassword);
router.post('/reset-password', requestValidator(validator?.resetPassword), authController?.resetPassword);

module.exports = router;
