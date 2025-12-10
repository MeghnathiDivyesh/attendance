const jwt = require('jsonwebtoken');
const configDtl = require('../../config/config');

const Response = require('../utils/response');
const response = new Response.init();

const { catchBlock } = require('../utils/utils.helper');

const userModel = require('../models/users.model');

const userVerification = async (req, res, next) => {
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
      decoded = jwt.verify(token, configDtl?.JWT?.encryption);
    } catch (error) {
      return response.sendFail(res, 'Invalid token.');
    }

    const user = await userModel.findById(decoded?.id).select('-password');
    if (!user) {
      return response.sendFail(res, 'User not found.');
    }

    req.user = user;
    next();
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports = userVerification;
