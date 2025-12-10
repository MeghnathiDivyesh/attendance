const Joi = require('joi');

module.exports.register = Joi.object({
  firstName: Joi.string().required().trim().label('First Name'),
  lastName: Joi.string().required().trim().label('Last Name'),
  email: Joi.string().email().required().trim().label('email'),
  phoneNo: Joi.string()
    .required()
    .length(10)
    .pattern(/^[0-9]+$/)
    .messages({
      'string.pattern.base': 'Phone number must have 10 digits.',
      'string.length': 'Phone number must be exactly 10 digits long.',
      'any.required': 'Phone number is required.',
    }),
  password: Joi.string().required().min(6).trim().label('Password'),
  dob: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Date format must be YYYY-MM-DD',
      'any.required': 'Date of birth is required',
    }),
  joiningDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Date format must be YYYY-MM-DD',
      'any.required': 'Date of birth is required',
    }),
  department: Joi.string().required().trim().label('Department'),
  role: Joi.string().required().trim().label('Role'),
});

module.exports.login = Joi.object({
  email: Joi.string().email().required().trim().label('email'),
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
