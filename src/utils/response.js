const httpCodes = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

class Response {
  constructor() {
    // Response Structure
    this.response = {
      status: false,
      message: '',
      data: {},
    };
  }

  send(res, message = '', data = {}, statusCode = httpCodes?.OK) {
    this.response.status = true;
    this.response.message = message;
    this.response.data = data;
    return res.status(statusCode).send(this.response);
  }

  sendFail(res, message = '', data = {}, statusCode = httpCodes?.BAD_REQUEST) {
    this.response.status = false;
    this.response.message = message;
    this.response.data = data;
    return res.status(statusCode).send(this.response);
  }

  notFound(res, message = 'Not Found') {
    this.response.status = false;
    this.response.message = message;
    this.response.data = {};
    return res.status(httpCodes?.NOT_FOUND).send(this.response);
  }

  unauthorized(res, message = 'Unauthorized') {
    this.response.status = false;
    this.response.message = message;
    this.response.data = {};
    return res.status(httpCodes?.UNAUTHORIZED).send(this.response);
  }

  forbiden(res, message = "You don't have permission to access.") {
    this.response.status = false;
    this.response.message = message;
    this.response.data = {};
    return res.status(httpCodes?.FORBIDDEN).send(this.response);
  }

  internalServerError(res, message = 'Internal server error.') {
    this.response.status = false;
    this.response.message = message;
    this.response.data = {};
    return res.status(httpCodes?.INTERNAL_SERVER_ERROR).send(this.response);
  }
  prepareSendFail(message = '', data = {}) {
    this.response.status = false;
    this.response.message = message;
    this.response.data = data;
  }
}

module.exports = {
  init: Response,
  httpCodes: httpCodes,
};
