const { Schema, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    year: {
      type: Schema.Types.ObjectId,
      ref: collectionNames?.years,
      default: null,
    },
    month: {
      type: String,
    },
    totalWorkingDay: {
      type: String,
    },
    totalHoliday: {
      type: String,
    },
    hoursPerDay: {
      type: String,
    },
    totalWorkingHours: {
      type: String,
    },
    note: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = model('months', schema, collectionNames?.months);
