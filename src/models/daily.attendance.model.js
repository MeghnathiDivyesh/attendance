const { Schema, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      default: null,
      ref: collectionNames?.users,
    },
    punchRecords: [
      {
        punchIn: { type: Date },
        punchOut: { type: Date, default: null },
      },
    ],
    workDate: {
      type: Date,
    },
    totalWorkingHours: {
      type: String,
    },
    totalBreakHours: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);
module.exports = model('dailyAttendance', schema, collectionNames?.dailyAttendances);
