const Joi = require('joi');

module.exports.register = Joi.object({
  userName: Joi.string().required().trim().label('Name'),
  email: Joi.string().email().required().trim().label('Email Address'),
  password: Joi.string().required().min(6).trim().label('Password'),
});

module.exports.login = Joi.object({
  email: Joi.string().email().required().trim().label('Email Address'),
  password: Joi.string().required().min(6).trim().label('Password'),
});

module.exports.forgotPassword = Joi.object({
  email: Joi.string().email().required().trim().label('email'),
});

module.exports.resetPassword = Joi.object({
  email: Joi.string().email().required().trim().label('email'),
  otp: Joi.number().required().label('OTP'),
  password: Joi.string().required().min(6).trim().label('Password'),
  confirmPassword: Joi.string().required().min(6).trim().label('confirm Password'),
});
