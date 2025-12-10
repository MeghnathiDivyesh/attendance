const { Schema, model, Model } = require('mongoose');

const collectionNames = require('../../config/models');

const schema = new Schema(
  {
    message: {
      type: String,
      default: '',
    },
    stack: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      default: 'error', // error, info
    },
  },
  {
    timestamps: true,
  },
);

class Log extends Model {
  static async addItem(data) {
    return await this.create(data);
  }
}

schema.loadClass(Log);

module.exports = model('logs', schema, collectionNames?.logs);
