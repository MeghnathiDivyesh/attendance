const { Schema, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    title: {
      type: String,
    },
    date: {
      type: Date,
    },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['public', 'company', 'optional'],
      default: 'company',
    },
    year: {
      type: Schema.Types.ObjectId,
      ref: collectionNames?.years,
      default: null,
    },
    month: {
      type: Schema.Types.ObjectId,
      ref: collectionNames?.months,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);
module.exports = model('holiday', schema, collectionNames?.holidays);
