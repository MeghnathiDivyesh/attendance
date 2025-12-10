const request = require('supertest');
const { createTestApp, resetMocks } = require('../testSetup');
const userModel = require('../../src/models/users.model');
const bcrypt = require('bcrypt');

const app = createTestApp();
resetMocks();

describe('Auth API - Login', () => {
  it('should return 400 if account does not exist', async () => {
    userModel.findOne.mockResolvedValue(null);

    const res = await request(app).post('/login').send({ email: 'wrong@test.com', password: '123456' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Account not found width this email');
  });

  it('should return 400 if bcrypt compare throws error', async () => {
    userModel.findOne.mockResolvedValue({ email: 'test@test.com', password: 'hashedpwd' });

    jest.spyOn(bcrypt, 'compare').mockImplementation(() => {
      throw new Error('bcrypt failed');
    });

    const res = await request(app).post('/login').send({ email: 'test@test.com', password: '123456' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('bcrypt err :bcrypt failed');
  });

  it('should return 400 if password is incorrect', async () => {
    userModel.findOne.mockResolvedValue({ email: 'test@test.com', password: 'hashedpwd' });

    bcrypt.compare = jest.fn().mockResolvedValue(false);

    const res = await request(app).post('/login').send({ email: 'test@test.com', password: 'wrongpwd' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Incorrect password');
  });

  it('should login successfully', async () => {
    userModel.findOne.mockResolvedValue({ _id: 'user123', email: 'test@test.com', password: 'hashedpwd' });

    bcrypt.compare = jest.fn().mockResolvedValue(true);

    userModel.getUserById = jest.fn().mockResolvedValue({ _id: 'user123', name: 'John' });

    const res = await request(app).post('/login').send({ email: 'test@test.com', password: '123456' });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('User logged in successfully');
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user._id).toBe('user123');
  });
});
