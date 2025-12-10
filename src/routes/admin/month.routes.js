const express = require('express');
const router = express.Router();

const requestValidator = require('../../middlewares/requestValidator.middleware');
const validator = require('../../validations/admin/month.validator');
const adminVerification = require('../../middlewares/adminVerification.middleware');

const monthController = require('../../controllers/admin/month.controllers');

router.post('/add', adminVerification, requestValidator(validator?.addItem), monthController?.addItem);
router.get('/', adminVerification, requestValidator(validator?.getAllItem), monthController?.getAllItem);
router.get('/single/:id', adminVerification, requestValidator(validator?.single), monthController?.getSingleItem);
router.put('/update/:id', adminVerification, requestValidator(validator?.updateItem), monthController?.updateItem);
router.delete('/delete/:id', adminVerification, requestValidator(validator?.deleteItem), monthController?.deleteItem);

module.exports = router;
