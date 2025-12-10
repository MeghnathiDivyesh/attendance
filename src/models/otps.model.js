const { Schema, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    email: {
      type: String,
    },
    otp: {
      type: Number,
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
    },
  },
  {
    timestamps: true,
  },
);

module.exports = model('otps', schema, collectionNames?.otps);
