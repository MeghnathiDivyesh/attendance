const express = require('express');
const bodyParser = require('body-parser');
const { login, register } = require('../src/controllers/auth.controllers');
const userModel = require('../src/models/users.model');

jest.mock('../src/models/users.model');

const createTestApp = () => {
  const app = express();
  app.use(bodyParser.json());

  app.post('/register', register);
  app.post('/login', login);

  return app;
};

const resetMocks = () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
};

module.exports = { createTestApp, resetMocks };
