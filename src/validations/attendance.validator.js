const Joi = require('joi');
const { page, pageRow, search, objectIdRequired } = require('./common.validator');

module.exports.getYear = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
});

module.exports.getMonth = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
  year: objectIdRequired.label('Year ID'),
});
module.exports.getMonthlyWorkSummary = Joi.object({
  year: objectIdRequired.label('Year ID'),
  month: objectIdRequired.label('Month ID'),
});

module.exports.getDayWorkSummary = Joi.object({
  year: objectIdRequired.label('Year ID'),
  month: objectIdRequired.label('Month ID'),
});
