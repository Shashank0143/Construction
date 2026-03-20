const jwt = require('jsonwebtoken');
const { User } = require('../models');
const authController = require('../controller/AuthController');

// Mock dependencies
jest.mock('jsonwebtoken');
jest.mock('../models', () => ({
  User: {
    login: jest.fn(),
    findOne: jest.fn(),
    generateEmployeeId: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  },
}));

// Suppress console.error output during tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => { });
  jest.spyOn(console, 'log').mockImplementation(() => { });
});

afterAll(() => {
  console.error.mockRestore();
  console.log.mockRestore();
});

describe('AuthController Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      user: { id: 'user-id-123' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
    // Re-suppress after clearAllMocks
    jest.spyOn(console, 'error').mockImplementation(() => { });
    jest.spyOn(console, 'log').mockImplementation(() => { });
  });

  // ==================== LOGIN ====================
  describe('login', () => {
    it('should return 400 if email is missing', async () => {
      req.body = { password: 'password123' };

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email and password are required',
      });
    });

    it('should return 400 if password is missing', async () => {
      req.body = { email: 'test@example.com' };

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email and password are required',
      });
    });

    it('should return 400 if both email and password are missing', async () => {
      req.body = {};

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email and password are required',
      });
    });

    it('should return 401 for invalid credentials', async () => {
      req.body = { email: 'test@example.com', password: 'wrongpassword' };
      User.login.mockResolvedValue({ success: false, message: 'Invalid credentials' });

      await authController.login(req, res);

      expect(User.login).toHaveBeenCalledWith('test@example.com', 'wrongpassword');
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid credentials',
      });
    });

    it('should return 200 and a token upon successful login', async () => {
      req.body = { email: 'test@example.com', password: 'password123' };
      const mockUser = {
        _id: 'user-id-123',
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        email: 'test@example.com',
        role: 'USER',
        permissions: ['read'],
        projectId: 'project-123',
        departmentId: 'dept-123',
        profilePictureUrl: 'https://example.com/pic.jpg',
      };
      User.login.mockResolvedValue({ success: true, user: mockUser });
      jwt.sign.mockReturnValue('mock-jwt-token');

      await authController.login(req, res);

      expect(jwt.sign).toHaveBeenCalledWith(
        { id: 'user-id-123', email: 'test@example.com', role: 'USER', projectId: 'project-123' },
        expect.any(String),
        { expiresIn: expect.any(String) }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        token: 'mock-jwt-token',
        user: {
          id: 'user-id-123',
          firstName: 'John',
          lastName: 'Doe',
          fullName: 'John Doe',
          email: 'test@example.com',
          role: 'USER',
          permissions: ['read'],
          projectId: 'project-123',
          departmentId: 'dept-123',
          profilePictureUrl: 'https://example.com/pic.jpg',
        },
      });
    });

    it('should return 500 for internal server error', async () => {
      req.body = { email: 'test@example.com', password: 'password123' };
      User.login.mockRejectedValue(new Error('DB Error'));

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal server error',
      });
    });
  });

  // ==================== ADMIN LOGIN ====================
  describe('adminLogin', () => {
    it('should return 400 if email or password is missing', async () => {
      req.body = {};

      await authController.adminLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email and password are required',
      });
    });

    it('should return 401 for invalid credentials', async () => {
      req.body = { email: 'admin@example.com', password: 'wrong' };
      User.login.mockResolvedValue({ success: false, message: 'Invalid credentials' });

      await authController.adminLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid credentials',
      });
    });

    it('should return 403 if user role is not admin', async () => {
      req.body = { email: 'user@example.com', password: 'password123' };
      const mockUser = {
        _id: 'user-id-123',
        role: 'USER',
        email: 'user@example.com',
      };
      User.login.mockResolvedValue({ success: true, user: mockUser });

      await authController.adminLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    });

    it('should return 200 for ADMIN role', async () => {
      req.body = { email: 'admin@example.com', password: 'adminpassword' };
      const mockAdmin = {
        _id: 'admin-id-123',
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        role: 'ADMIN',
        email: 'admin@example.com',
        permissions: ['all'],
        projectId: 'project-1',
        departmentId: 'dept-1',
        profilePictureUrl: null,
      };
      User.login.mockResolvedValue({ success: true, user: mockAdmin });
      jwt.sign.mockReturnValue('admin-jwt-token');

      await authController.adminLogin(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        token: 'admin-jwt-token',
        user: expect.objectContaining({ role: 'ADMIN' }),
      });
    });

    it('should return 200 for SUPERADMIN role', async () => {
      req.body = { email: 'super@example.com', password: 'superpassword' };
      const mockSuperAdmin = {
        _id: 'super-id-123',
        firstName: 'Super',
        lastName: 'Admin',
        fullName: 'Super Admin',
        role: 'SUPERADMIN',
        email: 'super@example.com',
        permissions: [],
        projectId: null,
        departmentId: null,
        profilePictureUrl: null,
      };
      User.login.mockResolvedValue({ success: true, user: mockSuperAdmin });
      jwt.sign.mockReturnValue('super-jwt-token');

      await authController.adminLogin(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, token: 'super-jwt-token' })
      );
    });

    it('should return 200 for MANAGER role', async () => {
      req.body = { email: 'manager@example.com', password: 'managerpass' };
      const mockManager = {
        _id: 'mgr-id-123',
        firstName: 'Manager',
        lastName: 'One',
        fullName: 'Manager One',
        role: 'MANAGER',
        email: 'manager@example.com',
        permissions: [],
        projectId: null,
        departmentId: null,
        profilePictureUrl: null,
      };
      User.login.mockResolvedValue({ success: true, user: mockManager });
      jwt.sign.mockReturnValue('manager-jwt-token');

      await authController.adminLogin(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, token: 'manager-jwt-token' })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.body = { email: 'admin@example.com', password: 'admin' };
      User.login.mockRejectedValue(new Error('DB connection lost'));

      await authController.adminLogin(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal server error',
      });
    });
  });

  // ==================== SIGNUP ====================
  describe('signup', () => {
    it('should return 400 if required fields are missing', async () => {
      req.body = { email: 'test@example.com' }; // Missing name and password

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Name, email and password are required',
      });
    });

    it('should return 409 if email already exists', async () => {
      req.body = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
      };
      User.findOne.mockResolvedValue({ _id: 'existing-id' });

      await authController.signup(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'jane@example.com' });
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email already registered',
      });
    });

    it('should create user with name field (parsed into firstName & lastName)', async () => {
      req.body = {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
        phone: '1234567890',
      };
      User.findOne.mockResolvedValue(null);
      User.generateEmployeeId.mockResolvedValue('EMP001');
      const mockNewUser = {
        _id: 'new-user-id',
        firstName: 'New',
        lastName: 'User',
        fullName: 'New User',
        email: 'new@example.com',
        phone: '1234567890',
        companyName: undefined,
        gstNo: undefined,
        role: 'ADMIN',
        employeeId: 'EMP001',
      };
      User.create.mockResolvedValue(mockNewUser);
      jwt.sign.mockReturnValue('new-user-token');

      await authController.signup(req, res);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'New',
          lastName: 'User',
          email: 'new@example.com',
          passwordHash: 'password123',
          employeeId: 'EMP001',
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'User registered successfully',
        token: 'new-user-token',
        user: expect.objectContaining({
          id: 'new-user-id',
          firstName: 'New',
          lastName: 'User',
          email: 'new@example.com',
        }),
      });
    });

    it('should create user with explicit firstName and lastName', async () => {
      req.body = {
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
        password: 'pass123',
      };
      User.findOne.mockResolvedValue(null);
      User.generateEmployeeId.mockResolvedValue('EMP002');
      const mockUser = {
        _id: 'alice-id',
        firstName: 'Alice',
        lastName: 'Smith',
        fullName: 'Alice Smith',
        email: 'alice@example.com',
        phone: undefined,
        companyName: undefined,
        gstNo: undefined,
        role: 'ADMIN',
        employeeId: 'EMP002',
      };
      User.create.mockResolvedValue(mockUser);
      jwt.sign.mockReturnValue('alice-token');

      await authController.signup(req, res);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({ firstName: 'Alice', lastName: 'Smith' })
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should handle single-word name (firstName = lastName)', async () => {
      req.body = {
        name: 'Ravi',
        email: 'ravi@example.com',
        password: 'pass123',
      };
      User.findOne.mockResolvedValue(null);
      User.generateEmployeeId.mockResolvedValue('EMP003');
      const mockUser = {
        _id: 'ravi-id',
        firstName: 'Ravi',
        lastName: 'Ravi',
        fullName: 'Ravi',
        email: 'ravi@example.com',
        phone: undefined,
        companyName: undefined,
        gstNo: undefined,
        role: 'ADMIN',
        employeeId: 'EMP003',
      };
      User.create.mockResolvedValue(mockUser);
      jwt.sign.mockReturnValue('ravi-token');

      await authController.signup(req, res);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({ firstName: 'Ravi', lastName: 'Ravi' })
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 409 on duplicate key error (error code 11000)', async () => {
      req.body = {
        firstName: 'Dup',
        email: 'dup@example.com',
        password: 'pass123',
      };
      User.findOne.mockResolvedValue(null);
      User.generateEmployeeId.mockResolvedValue('EMP004');
      const duplicateError = new Error('Duplicate key');
      duplicateError.code = 11000;
      User.create.mockRejectedValue(duplicateError);

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email already registered',
      });
    });

    it('should return 500 on unexpected error', async () => {
      req.body = {
        firstName: 'Error',
        email: 'error@example.com',
        password: 'pass123',
      };
      User.findOne.mockResolvedValue(null);
      User.generateEmployeeId.mockResolvedValue('EMP005');
      User.create.mockRejectedValue(new Error('Unexpected error'));

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal server error',
      });
    });
  });

  // ==================== GET CURRENT USER ====================
  describe('getCurrentUser', () => {
    // Helper to create a properly chained findById mock
    const setupFindByIdChain = (resolvedValue) => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockReturnThis(),
      };
      // The second populate() call returns the final promise
      let populateCallCount = 0;
      chain.populate.mockImplementation(() => {
        populateCallCount++;
        if (populateCallCount >= 2) {
          return Promise.resolve(resolvedValue);
        }
        return chain;
      });
      User.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return user details if found', async () => {
      const mockUser = {
        _id: 'user-id-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        role: 'USER',
      };
      setupFindByIdChain(mockUser);

      await authController.getCurrentUser(req, res);

      expect(User.findById).toHaveBeenCalledWith('user-id-123');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUser,
      });
    });

    it('should return 404 if user not found', async () => {
      setupFindByIdChain(null);

      await authController.getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'User not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      User.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await authController.getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal server error',
      });
    });
  });

  // ==================== LOGOUT ====================
  describe('logout', () => {
    it('should return success message', async () => {
      await authController.logout(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logged out successfully',
      });
    });

    it('should not call res.status (returns 200 by default)', async () => {
      await authController.logout(req, res);

      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
