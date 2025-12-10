const express = require('express');

const Router = express.Router();

const adminRoutes = require('./admin/index');
const authRoutes = require('./auth.routes');
const attendanceRoutes = require('./attendance.routes');

Router.use('/admin', adminRoutes);
Router.use('/auth', authRoutes);
Router.use('/attendance', attendanceRoutes);

module.exports = Router;
