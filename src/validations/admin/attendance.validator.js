const Joi = require('joi');
const { page, pageRow, search, objectIdRequired } = require('../common.validator');

module.exports.list = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
});

module.exports.getMonthlyWorkSummary = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
  year: objectIdRequired.label('Year'),
  month: objectIdRequired.label('Month'),
});

module.exports.getDayWorkSummary = Joi.object({
  userId: objectIdRequired.label('User ID'),
  year: objectIdRequired.label('Year'),
  month: objectIdRequired.label('Month'),
});
