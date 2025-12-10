const express = require('express');
const routes = express.Router();

const adminVerification = require('../../middlewares/adminVerification.middleware');
const requestValidator = require('../../middlewares/requestValidator.middleware');
const validator = require('../../validations/admin/holiday.validator');

const holiDayController = require('../../controllers/admin/holiday.controllers');

routes.get('/get-year', adminVerification, requestValidator(validator?.getYear), holiDayController?.getYear);
routes.get('/get-month', adminVerification, requestValidator(validator?.getMonth), holiDayController?.getMonth);
routes.post('/add', adminVerification, requestValidator(validator?.addItem), holiDayController?.addItem);
routes.get('/get-all', adminVerification, requestValidator(validator?.getAll), holiDayController?.getAll);
routes.get('/get-single/:id', adminVerification, requestValidator(validator?.getById), holiDayController?.getById);
routes.put('/update/:id', adminVerification, requestValidator(validator?.updateItem), holiDayController?.updateItem);
routes.delete('/delete/:id', adminVerification, requestValidator(validator?.deleteItem), holiDayController?.deleteItem);

module.exports = routes;
