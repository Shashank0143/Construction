const { Subcontractor } = require('../models');
const subcontractorController = require('../controller/SubcontractorController');

// Mock dependencies
jest.mock('../models', () => ({
  Subcontractor: {
    find: jest.fn(),
    findById: jest.fn(),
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

describe('SubcontractorController Unit Tests', () => {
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

  // ==================== GET SUBCONTRACTORS ====================
  describe('getSubcontractors', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Subcontractor.find.mockReturnValue(chain);
      return chain;
    };

    it('should return active subcontractors for a department', async () => {
      req.params = { departmentId: 'dept-1' };
      const mockSubs = [{ _id: 'sub-1', name: 'Vendor A' }];
      setupFindChain(mockSubs);

      await subcontractorController.getSubcontractors(req, res);

      expect(Subcontractor.find).toHaveBeenCalledWith({ departmentId: 'dept-1', status: 'Active' });
      expect(res.json).toHaveBeenCalledWith(mockSubs);
    });

    it('should return 500 on internal server error', async () => {
      Subcontractor.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await subcontractorController.getSubcontractors(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== GET SUBCONTRACTOR BY ID ====================
  describe('getSubcontractorById', () => {
    const setupFindByIdChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
      };
      // Recursively mock populate calls
      chain.populate.mockReturnValue(chain); 
      // Finally resolve of the populate chain
      chain.populate.mockResolvedValue(resolvedValue); 
      
      Subcontractor.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return subcontractor details if found', async () => {
      req.params = { subcontractorId: 'sub-1' };
      const mockSub = { _id: 'sub-1', name: 'Vendor A' };
      setupFindByIdChain(mockSub);

      await subcontractorController.getSubcontractorById(req, res);

      expect(Subcontractor.findById).toHaveBeenCalledWith('sub-1');
      expect(res.json).toHaveBeenCalledWith(mockSub);
    });

    it('should return 404 if not found', async () => {
      setupFindByIdChain(null);
      await subcontractorController.getSubcontractorById(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // ==================== CREATE SUBCONTRACTOR ====================
  describe('createSubcontractor', () => {
    it('should create successfully', async () => {
      req.params = { projectId: 'proj-1', departmentId: 'dept-1' };
      req.body = { name: 'New Vendor' };
      const mockSub = { _id: 'sub-1', name: 'New Vendor' };
      Subcontractor.create.mockResolvedValue(mockSub);

      await subcontractorController.createSubcontractor(req, res);

      expect(Subcontractor.create).toHaveBeenCalledWith(expect.objectContaining({
        name: 'New Vendor',
        projectId: 'proj-1',
        departmentId: 'dept-1',
        createdBy: 'user-id-123'
      }));
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  // ==================== UPDATE SUBCONTRACTOR ====================
  describe('updateSubcontractor', () => {
    it('should update successfully', async () => {
      req.params = { subcontractorId: 'sub-1' };
      req.body = { contactPerson: 'John' };
      Subcontractor.findByIdAndUpdate.mockResolvedValue({ _id: 'sub-1' });

      await subcontractorController.updateSubcontractor(req, res);

      expect(Subcontractor.findByIdAndUpdate).toHaveBeenCalledWith('sub-1', expect.any(Object), expect.any(Object));
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });

  // ==================== DELETE SUBCONTRACTOR ====================
  describe('deleteSubcontractor', () => {
    it('should delete successfully', async () => {
      req.params = { subcontractorId: 'sub-1' };
      Subcontractor.findByIdAndDelete.mockResolvedValue({ _id: 'sub-1' });

      await subcontractorController.deleteSubcontractor(req, res);

      expect(Subcontractor.findByIdAndDelete).toHaveBeenCalledWith('sub-1');
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
  });
});
