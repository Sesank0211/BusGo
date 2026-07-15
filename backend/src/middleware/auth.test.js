import { authRequired, passengerOnly, adminOnly } from './auth';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';

jest.mock('jsonwebtoken');

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      user: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  describe('authRequired', () => {
    it('should return 401 if token is missing', () => {
      authRequired(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Missing token.' });
    });

    it('should return 401 if token is invalid', () => {
      req.headers.authorization = 'Bearer invalid-token';
      jwt.verify.mockImplementation(() => { throw new Error('Invalid'); });
      
      authRequired(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired token.' });
    });

    it('should call next and set req.user if token is valid', () => {
      const payload = { sub: 'user1', role: 'passenger', pin: '1234' };
      req.headers.authorization = 'Bearer valid-token';
      jwt.verify.mockReturnValue(payload);
      
      authRequired(req, res, next);
      
      expect(req.user).toEqual({
        username: payload.sub,
        role: payload.role,
        pin: payload.pin
      });
      expect(next).toHaveBeenCalled();
    });
  });

  describe('passengerOnly', () => {
    it('should return 403 if role is not passenger', () => {
      req.user = { role: 'admin' };
      passengerOnly(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Passenger access only.' });
    });

    it('should call next if role is passenger', () => {
      req.user = { role: 'passenger' };
      passengerOnly(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe('adminOnly', () => {
    it('should return 403 if role is not admin', () => {
      req.user = { role: 'passenger' };
      adminOnly(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Admin access only.' });
    });

    it('should call next if role is admin', () => {
      req.user = { role: 'admin' };
      adminOnly(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });
});
