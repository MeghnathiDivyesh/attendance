const express = require('express');
const router = express.Router();

const requestValidator = require('../../middlewares/requestValidator.middleware');
const validator = require('../../validations/admin/year.validator');
const adminVerification = require('../../middlewares/adminVerification.middleware');

const yearController = require('../../controllers/admin/year.controllers');

router.post('/add', adminVerification, requestValidator(validator?.addItem), yearController?.addItem);
router.get('/', adminVerification, requestValidator(validator?.getAllItem), yearController?.getAllItem);
router.get('/single/:id', adminVerification, requestValidator(validator?.single), yearController?.getSingleItem);
router.put('/update/:id', adminVerification, requestValidator(validator?.updateItem), yearController?.updateItem);
router.delete('/delete/:id', adminVerification, requestValidator(validator?.deleteItem), yearController?.deleteItem);

module.exports = router;
