const _ = require('lodash');

const Response = require('../utils/response');
const response = new Response.init();

module.exports = (schema) => {
  return (req, res, next) => {
    const params = _.merge(req.params, req.query, req.body);

    const { error } = schema.validate(params);

    if (error) {
      return response.sendFail(res, error.details[0].message);
    }

    next();
  };
};
