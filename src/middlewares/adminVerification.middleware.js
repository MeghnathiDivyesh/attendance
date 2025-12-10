const jwt = require('jsonwebtoken');
const configDtl = require('../../config/config');

const Response = require('../utils/response');
const response = new Response.init();

const { catchBlock } = require('../utils/utils.helper');

const adminUserModel = require('../models/admin.users.model');

const adminVerification = async (req, res, next) => {
  try {
    let token = req.headers[configDtl?.restHeaderAuthKey];
    if (!token) {
      return response.sendFail(res, 'Access denied. No token provided.');
    }

    if (token.startsWith('Bearer ')) {
      token = token.slice(7, token.length).trimLeft();
    }

    let decoded;
    try {
      decoded = jwt.verify(token, configDtl?.adminJWT?.adminEncryption);
    } catch (error) {
      return response.sendFail(res, 'Invalid token.');
    }

    const admin = await adminUserModel.findById(decoded?.id).select('-password');
    if (!admin) {
      return response.sendFail(res, 'Admin not found.');
    }

    req.admin = admin;
    next();
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports = adminVerification;
