const { Schema, Model, model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
    },
    phoneNo: {
      type: Number,
    },
    password: {
      type: String,
    },
    dob: {
      type: Date,
    },
    joiningDate: {
      type: Date,
    },
    department: {
      type: String,
    },
    role: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

class user extends Model {
  static async getUserById(id) {
    return this.findById(id).select('-password');
  }
}
schema.loadClass(user);

module.exports = model('users', schema, collectionNames?.users);
