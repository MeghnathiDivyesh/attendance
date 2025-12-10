const { Schema, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    year: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = model('years', schema, collectionNames?.years);
