const Response = require('../utils/response');
const response = new Response.init();

const bcrypt = require('bcrypt');
const jwToken = require('jsonwebtoken');

const { catchBlock, generateOtp, sendMail } = require('../utils/utils.helper');

const configDtl = require('../../config/config');
const otpModel = require('../models/otps.model');
const userModel = require('../models/users.model');

const register = async (req, res) => {
  try {
    const { firstName, lastName, phoneNo, password, dob, joiningDate, department, role } = req.body;

    let { email } = req.body;
    email = email?.toLowerCase();

    // check email already exist
    let createdUser = await userModel.findOne({ email: email });
    if (createdUser) {
      return response.sendFail(res, 'This email is already in use.');
    }

    // password hash
    let hashPassword = null;
    try {
      hashPassword = await bcrypt.hash(password, parseInt(configDtl?.saltRounds));
    } catch (error) {
      return response.sendFail(res, 'bcrypt err :' + error?.message);
    }

    const data = {
      firstName,
      lastName,
      email,
      phoneNo,
      password: hashPassword,
      dob,
      joiningDate,
      department,
      role,
    };

    const user = userModel(data);
    await user.save();

    const userData = user.toObject();
    delete userData.password;

    return response.send(res, 'User registered successfully', { user: userData });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.register = register;

const login = async (req, res) => {
  try {
    let { email } = req.body;
    email = email?.toLowerCase();
    const { password } = req.body;

    let user = await userModel.findOne({ email: email });
    if (!user) {
      return response.sendFail(res, 'Account not found width this email');
    }

    // compare password
    let passwordCompare = null;
    try {
      passwordCompare = await bcrypt.compare(password, user?.password);
    } catch (error) {
      return response.sendFail(res, 'bcrypt err :' + error?.message);
    }

    if (!passwordCompare) {
      return response.sendFail(res, 'Incorrect password');
    }

    user = await userModel.getUserById(user?._id);

    // generate jwt token
    const token = jwToken.sign({ id: user?._id }, configDtl?.JWT?.encryption);

    return response.send(res, 'User logged in successfully', { user, token });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.login = login;

const forgotPassword = async (req, res) => {
  try {
    let { email } = req.body;
    email = email?.toLowerCase();

    let checkedOtp = await otpModel.findOne({ email });
    let newOtp = generateOtp();

    if (checkedOtp) {
      checkedOtp.otp = newOtp;
      checkedOtp.role = 'user';

      await checkedOtp.save();
    } else {
      await otpModel.create({
        email,
        otp: newOtp,
        role: 'user',
      });
    }

    sendMail(email, 'Your OTP for Password Reset', 'forgotPassword', {
      otp: newOtp,
      role: 'user',
    });

    return response.send(res, 'OTP sent successfully');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.forgotPassword = forgotPassword;

const resetPassword = async (req, res) => {
  try {
    const { otp, password, confirmPassword } = req.body;

    let { email } = req.body;
    email = email?.toLowerCase();

    let user = await userModel.findOne({ email: email });
    if (!user) {
      return response.sendFail(res, 'Account not found width this email');
    }

    if (password !== confirmPassword) {
      return response.sendFail(res, 'Oops! Passwords and confirmPassword do not match. Please try again.');
    }

    let checkedOtp = await otpModel.findOne({ email: email });
    if (checkedOtp?.otp !== otp) {
      return response.sendFail(res, 'Oops! The OTP you entered is incorrect. Please try again.');
    }

    // password hash
    let hashPassword = null;
    try {
      hashPassword = await bcrypt.hash(password, parseInt(configDtl?.saltRounds));
    } catch (error) {
      return response.sendFail(res, 'bcrypt err :' + error?.message);
    }

    user.password = hashPassword;
    await user.save();
    await checkedOtp.deleteOne();

    return response.send(res, 'Password reset successful');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.resetPassword = resetPassword;
