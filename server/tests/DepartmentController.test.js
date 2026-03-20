const { Department } = require('../models');
const departmentController = require('../controller/DepartmentController');

// Mock dependencies
jest.mock('../models', () => ({
  Department: {
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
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

describe('DepartmentController Unit Tests', () => {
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
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  // ==================== GET DEPARTMENTS ====================
  describe('getDepartments', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Department.find.mockReturnValue(chain);
      return chain;
    };

    it('should return departments for a project', async () => {
      req.params = { projectId: 'proj-1' };
      const mockDepts = [
        { _id: 'dept-1', name: 'Engineering' },
        { _id: 'dept-2', name: 'HR' },
      ];
      setupFindChain(mockDepts);

      await departmentController.getDepartments(req, res);

      expect(Department.find).toHaveBeenCalledWith({ projectId: 'proj-1' });
      expect(res.json).toHaveBeenCalledWith(mockDepts);
    });

    it('should return empty array if no departments', async () => {
      req.params = { projectId: 'proj-empty' };
      setupFindChain([]);

      await departmentController.getDepartments(req, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it('should return 500 on internal server error', async () => {
      req.params = { projectId: 'proj-1' };
      Department.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await departmentController.getDepartments(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch departments',
      });
    });
  });

  // ==================== GET DEPARTMENT BY ID ====================
  describe('getDepartmentById', () => {
    const setupFindByIdChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
      };
      let populateCallCount = 0;
      chain.populate.mockImplementation(() => {
        populateCallCount++;
        if (populateCallCount >= 2) {
          return Promise.resolve(resolvedValue);
        }
        return chain;
      });
      Department.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return a department by ID', async () => {
      req.params = { departmentId: 'dept-1' };
      const mockDept = { _id: 'dept-1', name: 'Engineering', projectId: { name: 'Project A' } };
      setupFindByIdChain(mockDept);

      await departmentController.getDepartmentById(req, res);

      expect(Department.findById).toHaveBeenCalledWith('dept-1');
      expect(res.json).toHaveBeenCalledWith(mockDept);
    });

    it('should return 404 if department not found', async () => {
      req.params = { departmentId: 'invalid-id' };
      setupFindByIdChain(null);

      await departmentController.getDepartmentById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Department not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { departmentId: 'dept-1' };
      Department.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await departmentController.getDepartmentById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch department',
      });
    });
  });

  // ==================== CREATE DEPARTMENT ====================
  describe('createDepartment', () => {
    it('should create a department successfully', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = {
        name: 'Engineering',
        code: 'ENG',
        description: 'Engineering Department',
        headUserId: 'user-456',
      };
      Department.findOne.mockResolvedValue(null);
      const mockDept = { _id: 'dept-1', ...req.body, projectId: 'proj-1' };
      Department.create.mockResolvedValue(mockDept);

      await departmentController.createDepartment(req, res);

      expect(Department.findOne).toHaveBeenCalledWith({
        projectId: 'proj-1',
        name: 'Engineering',
      });
      expect(Department.create).toHaveBeenCalledWith({
        projectId: 'proj-1',
        name: 'Engineering',
        code: 'ENG',
        description: 'Engineering Department',
        headUserId: 'user-456',
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Department created successfully',
        data: mockDept,
      });
    });

    it('should return 409 if department name already exists in project', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { name: 'Engineering' };
      Department.findOne.mockResolvedValue({ _id: 'existing-dept' });

      await departmentController.createDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Department name already exists in this project',
      });
    });

    it('should return 409 on duplicate key error (error code 11000)', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { name: 'Engineering', code: 'ENG' };
      Department.findOne.mockResolvedValue(null);
      const dupError = new Error('Duplicate key');
      dupError.code = 11000;
      Department.create.mockRejectedValue(dupError);

      await departmentController.createDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Department name already exists',
      });
    });

    it('should return 500 on unexpected error', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { name: 'Engineering' };
      Department.findOne.mockResolvedValue(null);
      Department.create.mockRejectedValue(new Error('Unexpected'));

      await departmentController.createDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create department',
      });
    });
  });

  // ==================== UPDATE DEPARTMENT ====================
  describe('updateDepartment', () => {
    it('should update a department successfully', async () => {
      req.params = { departmentId: 'dept-1' };
      req.body = { name: 'Updated Engineering' };
      const mockUpdated = { _id: 'dept-1', name: 'Updated Engineering' };
      Department.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await departmentController.updateDepartment(req, res);

      expect(Department.findByIdAndUpdate).toHaveBeenCalledWith(
        'dept-1',
        { $set: { name: 'Updated Engineering' } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Department updated successfully',
        data: mockUpdated,
      });
    });

    it('should return 404 if department not found', async () => {
      req.params = { departmentId: 'invalid-id' };
      req.body = { name: 'Test' };
      Department.findByIdAndUpdate.mockResolvedValue(null);

      await departmentController.updateDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Department not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { departmentId: 'dept-1' };
      req.body = {};
      Department.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await departmentController.updateDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update department',
      });
    });
  });

  // ==================== DELETE DEPARTMENT ====================
  describe('deleteDepartment', () => {
    it('should delete a department successfully', async () => {
      req.params = { departmentId: 'dept-1' };
      Department.findByIdAndDelete.mockResolvedValue({ _id: 'dept-1' });

      await departmentController.deleteDepartment(req, res);

      expect(Department.findByIdAndDelete).toHaveBeenCalledWith('dept-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Department deleted successfully',
      });
    });

    it('should return 404 if department not found', async () => {
      req.params = { departmentId: 'invalid-id' };
      Department.findByIdAndDelete.mockResolvedValue(null);

      await departmentController.deleteDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Department not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { departmentId: 'dept-1' };
      Department.findByIdAndDelete.mockRejectedValue(new Error('DB Error'));

      await departmentController.deleteDepartment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to delete department',
      });
    });
  });
});
