const { BOQItem } = require('../models');
const boqController = require('../controller/BOQController');

// Mock dependencies
jest.mock('../models', () => ({
  BOQItem: {
    find: jest.fn(),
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

describe('BOQController Unit Tests', () => {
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

  // ==================== GET BOQ ====================
  describe('getBOQ', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      BOQItem.find.mockReturnValue(chain);
      return chain;
    };

    it('should return BOQ items for a project', async () => {
      req.params = { projectId: 'proj-1' };
      const mockItems = [
        { _id: 'boq-1', itemCode: 'C001', category: 'Cement' },
        { _id: 'boq-2', itemCode: 'S001', category: 'Steel' },
      ];
      setupFindChain(mockItems);

      await boqController.getBOQ(req, res);

      expect(BOQItem.find).toHaveBeenCalledWith({ projectId: 'proj-1' });
      expect(res.json).toHaveBeenCalledWith(mockItems);
    });

    it('should return empty array if no BOQ items found', async () => {
      req.params = { projectId: 'proj-empty' };
      setupFindChain([]);

      await boqController.getBOQ(req, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it('should return 500 on internal server error', async () => {
      req.params = { projectId: 'proj-1' };
      BOQItem.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await boqController.getBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch BOQ',
      });
    });
  });

  // ==================== CREATE BOQ ====================
  describe('createBOQ', () => {
    it('should create a BOQ item successfully', async () => {
      req.body = {
        itemCode: 'C001',
        description: 'OPC Cement',
        unit: 'Bags',
        quantity: 100,
        rate: 350,
        category: 'Cement',
        projectId: 'proj-1',
      };
      const mockItem = { _id: 'boq-1', ...req.body, createdBy: 'user-id-123' };
      BOQItem.create.mockResolvedValue(mockItem);

      await boqController.createBOQ(req, res);

      expect(BOQItem.create).toHaveBeenCalledWith(
        expect.objectContaining({
          itemCode: 'C001',
          createdBy: 'user-id-123',
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'BOQ item created successfully',
        data: mockItem,
      });
    });

    it('should return 500 on creation error', async () => {
      req.body = { itemCode: 'C001' };
      BOQItem.create.mockRejectedValue(new Error('Validation Error'));

      await boqController.createBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create BOQ item',
      });
    });
  });

  // ==================== UPDATE BOQ ====================
  describe('updateBOQ', () => {
    it('should update a BOQ item successfully', async () => {
      req.params = { boqId: 'boq-1' };
      req.body = { quantity: 200 };
      const mockUpdated = { _id: 'boq-1', quantity: 200 };
      BOQItem.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await boqController.updateBOQ(req, res);

      expect(BOQItem.findByIdAndUpdate).toHaveBeenCalledWith(
        'boq-1',
        { $set: { quantity: 200 } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'BOQ item updated successfully',
        data: mockUpdated,
      });
    });

    it('should return 404 if BOQ item not found', async () => {
      req.params = { boqId: 'invalid-id' };
      req.body = { quantity: 200 };
      BOQItem.findByIdAndUpdate.mockResolvedValue(null);

      await boqController.updateBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'BOQ item not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { boqId: 'boq-1' };
      req.body = {};
      BOQItem.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await boqController.updateBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update BOQ item',
      });
    });
  });

  // ==================== DELETE BOQ ====================
  describe('deleteBOQ', () => {
    it('should delete a BOQ item successfully', async () => {
      req.params = { boqId: 'boq-1' };
      BOQItem.findByIdAndDelete.mockResolvedValue({ _id: 'boq-1' });

      await boqController.deleteBOQ(req, res);

      expect(BOQItem.findByIdAndDelete).toHaveBeenCalledWith('boq-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'BOQ item deleted successfully',
      });
    });

    it('should return 404 if BOQ item not found', async () => {
      req.params = { boqId: 'invalid-id' };
      BOQItem.findByIdAndDelete.mockResolvedValue(null);

      await boqController.deleteBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'BOQ item not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { boqId: 'boq-1' };
      BOQItem.findByIdAndDelete.mockRejectedValue(new Error('DB Error'));

      await boqController.deleteBOQ(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to delete BOQ item',
      });
    });
  });
});
