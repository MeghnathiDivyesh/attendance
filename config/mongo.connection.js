const mongoose = require('mongoose');
const CONFIG = require('./config');

module.exports = async () => {
  try {
    await mongoose.connect(CONFIG.dbUri, {});
    console.log(`Connected to ${CONFIG.dbUri}`);
  } catch (error) {
    console.log('Error connecting to MongoDB with Mongoose:', error);
  }
};
