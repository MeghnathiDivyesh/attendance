const dotenv = require('dotenv');
dotenv.config();

const CONFIG = {};

CONFIG.port = process.env.PORT || 3000;
CONFIG.appName = process.env.APP_NAME || 'Attendance Management System';

CONFIG.dbUri = process.env.DB_URI || 'mongodb://localhost:27017/attendance';

CONFIG.restHeaderAuthKey = process.env.REST_HEADER_AUTH_KEY || 'authorization';

CONFIG.saltRounds = process.env.BCRYPT_SALT_ROUNDS || 10;

CONFIG.adminJWT = {
  adminEncryption: process.env.ADMIN_JWT_ENCRYPTION || 'KjYzMQvsYEdjtiacpo',
};

CONFIG.JWT = {
  encryption: process.env.JWT_ENCRYPTION || 'ngityhtoerhtryjyt',
};

CONFIG.smtp = {
  email_user: process.env.EMAIL_USER || '7aa4f2649a6ed0',
  email_password: process.env.EMAIL_PASSWORD || '9ee3b84fb5daf1',
};

module.exports = CONFIG;
