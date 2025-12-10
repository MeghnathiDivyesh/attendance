const { Schema, model, Model } = require('mongoose');
const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    userName: {
      type: String,
    },
    email: {
      type: String,
    },
    password: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

class adminUser extends Model {
  static async getAdminUserById(id) {
    return this.findById(id).select('-password');
  }
}
schema.loadClass(adminUser);

module.exports = model('adminUsers', schema, collectionNames?.adminUsers);
