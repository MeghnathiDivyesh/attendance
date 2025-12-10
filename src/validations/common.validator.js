const Joi = require('joi');

module.exports.page = Joi.number().integer().min(1).optional().default(1).description('Page').label('Page');

module.exports.pageRow = Joi.number().integer().min(1).optional().default(10).description('Page Row').label('Page Row');

module.exports.search = Joi.string().optional().trim().allow('', null).label('Search');

module.exports.objectIdRequired = Joi.string()
  .pattern(new RegExp(/^[0-9a-fA-F]{24}$/))
  .required()
  .label('ID')
  .messages({
    'any.required': '{{#label}} is required',
    'string.pattern.base': 'Invalid {{#label}}',
  });

module.exports.objectIdOptional = Joi.string()
  .pattern(new RegExp(/^[0-9a-fA-F]{24}$/))
  .optional()
  .label('ID')
  .messages({
    'any.required': '{{#label}} is required',
    'string.pattern.base': 'Invalid {{#label}}',
  });
