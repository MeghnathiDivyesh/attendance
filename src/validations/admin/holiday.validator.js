const Joi = require('joi');
const { objectIdRequired, page, pageRow, search } = require('../common.validator');

module.exports.getYear = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
});

module.exports.getMonth = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
  year: objectIdRequired.label('Year'),
});

module.exports.addItem = Joi.object({
  year: objectIdRequired.label('Year'),
  month: objectIdRequired.label('Month'),
  title: Joi.string().required().trim().label('Title'),
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Date format must be YYYY-MM-DD',
      'any.required': 'Date of birth is required',
    }),
  description: Joi.string().required().label('Description'),
  type: Joi.string().required().trim().label('Type'),
});

module.exports.getAll = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
  year: objectIdRequired.label('Year'),
  month: objectIdRequired.label('Month'),
});

module.exports.getById = Joi.object({
  id: objectIdRequired.label('Holiday ID'),
});

module.exports.updateItem = Joi.object({
  id: objectIdRequired.label('Holiday ID'),
  title: Joi.string().optional().trim().label('Title'),
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Date format must be YYYY-MM-DD',
      'any.required': 'Date of birth is required',
    }),
  description: Joi.string().optional().label('Description'),
  type: Joi.string().optional().trim().label('Type'),
});

module.exports.deleteItem = Joi.object({
  id: objectIdRequired.label('Holiday ID'),
});
