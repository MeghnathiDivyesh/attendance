const Joi = require('joi');
const { objectIdRequired, page, pageRow, search } = require('../common.validator');

module.exports.addItem = Joi.object({
  year: Joi.string()
    .required()
    .length(4)
    .pattern(/^[0-9]+$/)
    .trim()
    .label('Year'),
});

module.exports.single = Joi.object({
  id: objectIdRequired.label('Year ID'),
});

module.exports.updateItem = Joi.object({
  id: objectIdRequired.label('Year ID'),
  year: Joi.string()
    .required()
    .length(4)
    .pattern(/^[0-9]+$/)
    .trim()
    .label('Year'),
});

module.exports.getAllItem = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
});

module.exports.deleteItem = Joi.object({
  id: objectIdRequired.label('Year ID'),
});
