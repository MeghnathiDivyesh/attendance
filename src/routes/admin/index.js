const express = require('express');
const Router = express.Router();

const adminAuthRoutes = require('./auth.routes');
const attendanceRoutes = require('./attendance.routes');
const yearRoutes = require('./year.routes');
const monthRoutes = require('./month.routes');
const holiDayRoutes = require('./holiday.routes');

Router.use('/year', yearRoutes);
Router.use('/month', monthRoutes);
Router.use('/auth', adminAuthRoutes);
Router.use('/holiday', holiDayRoutes);
Router.use('/attendance', attendanceRoutes);

module.exports = Router;
