const { User } = require('../models');
const userController = require('../controller/UserController');

// Mock dependencies
jest.mock('../models', () => ({
  User: {
    find: jest.fn(),
    findById: jest.fn(),
    generateEmployeeId: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

// Suppress console output during tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
  console.log.mockRestore();
});

describe('UserController Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
      user: { id: 'user-id-123' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  // ==================== GET USERS ====================
  describe('getUsers', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      User.find.mockReturnValue(chain);
      return chain;
    };

    it('should return users for a project', async () => {
      req.params = { projectId: 'proj-1' };
      const mockUsers = [{ _id: 'u1', firstName: 'Alice' }];
      setupFindChain(mockUsers);

      await userController.getUsers(req, res);

      expect(User.find).toHaveBeenCalledWith({ projectId: 'proj-1' });
      expect(res.json).toHaveBeenCalledWith(mockUsers);
    });

    it('should return 500 on internal server error', async () => {
      User.find.mockImplementation(() => { throw new Error('DB Error'); });
      await userController.getUsers(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== GET USER BY ID ====================
  describe('getUserById', () => {
    const setupFindByIdChain = (resolvedValue) => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockReturnThis(),
      };
      // Chain populate calls
      chain.populate.mockReturnValue(chain);
      // Final resolution
      chain.populate.mockResolvedValue(resolvedValue);
      
      User.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return user details if found', async () => {
      req.params = { userId: 'u1' };
      const mockUser = { _id: 'u1', firstName: 'Alice' };
      setupFindByIdChain(mockUser);

      await userController.getUserById(req, res);

      expect(User.findById).toHaveBeenCalledWith('u1');
      expect(res.json).toHaveBeenCalledWith(mockUser);
    });

    it('should return 404 if not found', async () => {
      setupFindByIdChain(null);
      await userController.getUserById(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // ==================== CREATE USER ====================
  describe('createUser', () => {
    it('should create a user successfully', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { firstName: 'Alice', email: 'alice@test.com' };
      User.generateEmployeeId.mockResolvedValue('EMP001');
      User.create.mockResolvedValue({ _id: 'u1' });
      
      const chain = {
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockResolvedValue({ _id: 'u1', employeeId: 'EMP001' })
      };
      User.findById.mockReturnValue(chain);

      await userController.createUser(req, res);

      expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
        firstName: 'Alice',
        employeeId: 'EMP001',
        projectId: 'proj-1'
      }));
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 409 on duplicate email', async () => {
      req.params = { projectId: 'proj-1' };
      const err = new Error('Duplicate');
      err.code = 11000;
      User.create.mockRejectedValue(err);

      await userController.createUser(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Email already exists' }));
    });
  });

  // ==================== UPDATE USER ====================
  describe('updateUser', () => {
    it('should update user successfully and strip password fields', async () => {
      req.params = { userId: 'u1' };
      req.body = { firstName: 'Bob', password: 'secret123' };
      
      const chain = {
        select: jest.fn().mockResolvedValue({ _id: 'u1', firstName: 'Bob' })
      };
      User.findByIdAndUpdate.mockReturnValue(chain);

      await userController.updateUser(req, res);

      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(
        'u1',
        { $set: { firstName: 'Bob' } }, // password fields should be deleted
        expect.any(Object)
      );
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });

  // ==================== DELETE USER ====================
  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      req.params = { userId: 'u1' };
      User.findByIdAndDelete.mockResolvedValue({ _id: 'u1' });

      await userController.deleteUser(req, res);

      expect(User.findByIdAndDelete).toHaveBeenCalledWith('u1');
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });

  // ==================== CHANGE PASSWORD ====================
  describe('changePassword', () => {
    it('should change password successfully if current password match', async () => {
      req.params = { userId: 'u1' };
      req.body = { currentPassword: 'old', newPassword: 'new' };
      
      const mockUser = {
        _id: 'u1',
        comparePassword: jest.fn().mockResolvedValue(true),
        save: jest.fn().mockResolvedValue(true)
      };
      User.findById.mockResolvedValue(mockUser);

      await userController.changePassword(req, res);

      expect(mockUser.comparePassword).toHaveBeenCalledWith('old');
      expect(mockUser.passwordHash).toBe('new');
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });

    it('should return 400 if current password is incorrect', async () => {
      req.params = { userId: 'u1' };
      req.body = { currentPassword: 'wrong', newPassword: 'new' };
      
      const mockUser = {
        _id: 'u1',
        comparePassword: jest.fn().mockResolvedValue(false)
      };
      User.findById.mockResolvedValue(mockUser);

      await userController.changePassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Current password is incorrect' }));
    });
  });
});
