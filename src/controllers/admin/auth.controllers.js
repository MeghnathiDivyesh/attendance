const Response = require('../../utils/response');
const response = new Response.init();

const bcrypt = require('bcrypt');
const jwToken = require('jsonwebtoken');

const { catchBlock, sendMail, generateOtp } = require('../../utils/utils.helper');

const configDtl = require('../../../config/config');
const otpModel = require('../../models/otps.model');
const adminUserModel = require('../../models/admin.users.model');

const register = async (req, res) => {
  try {
    const { userName, password } = req.body;
    let { email } = req.body;
    email = email?.toLowerCase();

    // check email already exist
    const createdAdminUser = await adminUserModel.findOne({ email });
    if (createdAdminUser) {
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
      userName,
      email,
      password: hashPassword,
    };

    const adminUser = new adminUserModel(data);
    await adminUser.save();

    const userData = adminUser.toObject();
    delete userData.password;

    return response.send(res, 'Admin registered successfully', { admin: userData });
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

    let adminUser = await adminUserModel.findOne({ email: email });
    if (!adminUser) {
      return response.sendFail(res, 'Account not found width this email');
    }

    adminUser.isActive = true;
    adminUser.lastLogin = new Date();
    await adminUser.save();

    // compare password
    let passwordCompare = null;
    try {
      passwordCompare = await bcrypt.compare(password, adminUser?.password);
    } catch (error) {
      return response.sendFail(res, 'bcrypt err :' + error?.message);
    }

    if (!passwordCompare) {
      return response.sendFail(res, 'Incorrect password');
    }

    adminUser = await adminUserModel.getAdminUserById(adminUser?._id);

    // generate jwt token
    const token = jwToken.sign({ id: adminUser?._id }, configDtl?.adminJWT?.adminEncryption);

    return response.send(res, 'Admin logged in successfully', { adminUser, token });
  } catch (error) {
    return catchBlock(error, res);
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
      checkedOtp.role = 'admin';
      await checkedOtp.save();
    } else {
      await otpModel.create({
        email,
        otp: newOtp,
        role: 'admin',
      });
    }

    sendMail(email, 'Your OTP for Password Reset', 'forgotPassword', {
      otp: newOtp,
      role: 'admin',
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

    let admin = await adminUserModel.findOne({ email: email });
    if (!admin) {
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

    admin.password = hashPassword;
    await admin.save();
    await checkedOtp.deleteOne();

    return response.send(res, 'Password reset successful');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.resetPassword = resetPassword;
