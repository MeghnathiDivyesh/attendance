const Joi = require('joi');
const { objectIdRequired, objectIdOptional, page, pageRow, search } = require('../common.validator');

module.exports.addItem = Joi.object({
  year: objectIdRequired.label('Year ID'),
  month: Joi.string()
    .valid(
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    )
    .required()
    .trim()
    .label('Month'),
  hoursPerDay: Joi.number().required().label('Hours Per Day'),
  note: Joi.string().optional().label('Note'),
});

module.exports.single = Joi.object({
  id: objectIdRequired.label('Month ID'),
});

module.exports.updateItem = Joi.object({
  id: objectIdRequired.label('Month ID'),
  year: objectIdOptional.label('Year ID'),
  month: Joi.string()
    .valid(
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    )
    .optional()
    .trim()
    .label('Month'),
  hoursPerDay: Joi.number().optional().label('Total Working Hours'),
  note: Joi.string().optional().label('Note'),
});

module.exports.getAllItem = Joi.object({
  page: page,
  pageRow: pageRow,
  search: search,
});

module.exports.deleteItem = Joi.object({
  id: objectIdRequired.label('Month ID'),
});
