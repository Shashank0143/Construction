const { InventoryItem, InventoryIssue, InventoryReturn } = require('../models');
const inventoryController = require('../controller/InventoryController');

// Mock dependencies
jest.mock('../models', () => ({
  InventoryItem: {
    find: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
  InventoryIssue: {
    issueItem: jest.fn(),
    find: jest.fn(),
  },
  InventoryReturn: {
    returnItem: jest.fn(),
    find: jest.fn(),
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

describe('InventoryController Unit Tests', () => {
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

  // ==================== GET INVENTORY ITEMS ====================
  describe('getInventoryItems', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      InventoryItem.find.mockReturnValue(chain);
      return chain;
    };

    it('should return all inventory items without filters', async () => {
      const mockItems = [
        { _id: 'item-1', name: 'Cement', currentStock: 100 },
        { _id: 'item-2', name: 'Steel', currentStock: 50 },
      ];
      setupFindChain(mockItems);

      await inventoryController.getInventoryItems(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith({});
      expect(res.json).toHaveBeenCalledWith(mockItems);
    });

    it('should filter by projectId, departmentId, and category', async () => {
      req.query = { projectId: 'proj-1', departmentId: 'dept-1', category: 'Cement' };
      setupFindChain([]);

      await inventoryController.getInventoryItems(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith({
        projectId: 'proj-1',
        departmentId: 'dept-1',
        category: 'Cement',
      });
    });

    it('should return 500 on internal server error', async () => {
      InventoryItem.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await inventoryController.getInventoryItems(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch inventory',
      });
    });
  });

  // ==================== ADD INVENTORY ITEM ====================
  describe('addInventoryItem', () => {
    it('should add an inventory item successfully', async () => {
      req.body = { name: 'Cement', unit: 'Bags', currentStock: 100, projectId: 'proj-1' };
      const mockItem = { _id: 'item-1', ...req.body, createdBy: 'user-id-123' };
      InventoryItem.create.mockResolvedValue(mockItem);

      await inventoryController.addInventoryItem(req, res);

      expect(InventoryItem.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Cement', createdBy: 'user-id-123' })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item added successfully',
        data: mockItem,
      });
    });

    it('should return 500 on creation error', async () => {
      req.body = { name: 'Cement' };
      InventoryItem.create.mockRejectedValue(new Error('Validation Error'));

      await inventoryController.addInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to add item',
      });
    });
  });

  // ==================== UPDATE INVENTORY ITEM ====================
  describe('updateInventoryItem', () => {
    it('should update an inventory item successfully', async () => {
      req.params = { itemId: 'item-1' };
      req.body = { currentStock: 200 };
      const mockUpdated = { _id: 'item-1', currentStock: 200 };
      InventoryItem.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await inventoryController.updateInventoryItem(req, res);

      expect(InventoryItem.findByIdAndUpdate).toHaveBeenCalledWith(
        'item-1',
        { $set: { currentStock: 200 } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item updated successfully',
        data: mockUpdated,
      });
    });

    it('should return 404 if item not found', async () => {
      req.params = { itemId: 'invalid-id' };
      req.body = { currentStock: 200 };
      InventoryItem.findByIdAndUpdate.mockResolvedValue(null);

      await inventoryController.updateInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Item not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { itemId: 'item-1' };
      req.body = {};
      InventoryItem.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await inventoryController.updateInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update item',
      });
    });
  });

  // ==================== DELETE INVENTORY ITEM ====================
  describe('deleteInventoryItem', () => {
    it('should delete an inventory item successfully', async () => {
      req.params = { itemId: 'item-1' };
      InventoryItem.findByIdAndDelete.mockResolvedValue({ _id: 'item-1' });

      await inventoryController.deleteInventoryItem(req, res);

      expect(InventoryItem.findByIdAndDelete).toHaveBeenCalledWith('item-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item deleted successfully',
      });
    });

    it('should return 404 if item not found', async () => {
      req.params = { itemId: 'invalid-id' };
      InventoryItem.findByIdAndDelete.mockResolvedValue(null);

      await inventoryController.deleteInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Item not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { itemId: 'item-1' };
      InventoryItem.findByIdAndDelete.mockRejectedValue(new Error('DB Error'));

      await inventoryController.deleteInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to delete item',
      });
    });
  });

  // ==================== ISSUE INVENTORY ITEM ====================
  describe('issueInventoryItem', () => {
    it('should issue an inventory item successfully', async () => {
      req.body = { itemId: 'item-1', quantity: 10, issuedToUserId: 'user-456' };
      const mockResult = { success: true, message: 'Item issued', data: {} };
      InventoryIssue.issueItem.mockResolvedValue(mockResult);

      await inventoryController.issueInventoryItem(req, res);

      expect(InventoryIssue.issueItem).toHaveBeenCalledWith(
        expect.objectContaining({
          itemId: 'item-1',
          quantity: 10,
          issuedBy: 'user-id-123',
        })
      );
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 400 if issue fails', async () => {
      req.body = { itemId: 'item-1', quantity: 99999 };
      InventoryIssue.issueItem.mockResolvedValue({
        success: false,
        message: 'Insufficient stock',
      });

      await inventoryController.issueInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Insufficient stock',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.body = {};
      InventoryIssue.issueItem.mockRejectedValue(new Error('DB Error'));

      await inventoryController.issueInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to issue item',
      });
    });
  });

  // ==================== GET ISSUED ITEMS ====================
  describe('getIssuedItems', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      InventoryIssue.find.mockReturnValue(chain);
      return chain;
    };

    it('should return issued items', async () => {
      const mockIssues = [{ _id: 'issue-1', itemId: 'item-1', quantity: 10 }];
      setupFindChain(mockIssues);

      await inventoryController.getIssuedItems(req, res);

      expect(res.json).toHaveBeenCalledWith(mockIssues);
    });

    it('should filter by projectId and status', async () => {
      req.query = { projectId: 'proj-1', status: 'Pending' };
      setupFindChain([]);

      await inventoryController.getIssuedItems(req, res);

      expect(InventoryIssue.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1', status: 'Pending' })
      );
    });

    it('should return 500 on internal server error', async () => {
      InventoryIssue.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await inventoryController.getIssuedItems(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch issued items',
      });
    });
  });

  // ==================== RETURN INVENTORY ITEM ====================
  describe('returnInventoryItem', () => {
    it('should return an inventory item successfully', async () => {
      req.body = { issueId: 'issue-1', quantity: 5 };
      const mockResult = { success: true, message: 'Item returned', data: {} };
      InventoryReturn.returnItem.mockResolvedValue(mockResult);

      await inventoryController.returnInventoryItem(req, res);

      expect(InventoryReturn.returnItem).toHaveBeenCalledWith(
        expect.objectContaining({
          issueId: 'issue-1',
          receivedBy: 'user-id-123',
        })
      );
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 400 if return fails', async () => {
      req.body = {};
      InventoryReturn.returnItem.mockResolvedValue({
        success: false,
        message: 'Invalid return',
      });

      await inventoryController.returnInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 500 on internal server error', async () => {
      req.body = {};
      InventoryReturn.returnItem.mockRejectedValue(new Error('DB Error'));

      await inventoryController.returnInventoryItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to return item',
      });
    });
  });

  // ==================== GET ISSUE HISTORY ====================
  describe('getIssueHistory', () => {
    it('should return issue history with issues and returns', async () => {
      const mockIssues = [{ _id: 'issue-1' }];
      const mockReturns = [{ _id: 'return-1' }];

      const issueChain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockIssues),
      };
      const returnChain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(mockReturns),
      };
      InventoryIssue.find.mockReturnValue(issueChain);
      InventoryReturn.find.mockReturnValue(returnChain);

      await inventoryController.getIssueHistory(req, res);

      expect(res.json).toHaveBeenCalledWith({
        issues: mockIssues,
        returns: mockReturns,
      });
    });

    it('should filter by projectId', async () => {
      req.query = { projectId: 'proj-1' };
      const issueChain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
      };
      const returnChain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
      };
      InventoryIssue.find.mockReturnValue(issueChain);
      InventoryReturn.find.mockReturnValue(returnChain);

      await inventoryController.getIssueHistory(req, res);

      expect(InventoryIssue.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1' })
      );
    });

    it('should return 500 on internal server error', async () => {
      InventoryIssue.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await inventoryController.getIssueHistory(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch history',
      });
    });
  });

  // ==================== GET LOW STOCK ITEMS ====================
  describe('getLowStockItems', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      InventoryItem.find.mockReturnValue(chain);
      return chain;
    };

    it('should return low stock items', async () => {
      const mockItems = [{ _id: 'item-1', name: 'Cement', currentStock: 5, minStockLevel: 10 }];
      setupFindChain(mockItems);

      await inventoryController.getLowStockItems(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith(
        expect.objectContaining({
          $expr: { $lte: ['$currentStock', '$minStockLevel'] },
        })
      );
      expect(res.json).toHaveBeenCalledWith(mockItems);
    });

    it('should filter by projectId', async () => {
      req.query = { projectId: 'proj-1' };
      setupFindChain([]);

      await inventoryController.getLowStockItems(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1' })
      );
    });

    it('should return 500 on internal server error', async () => {
      InventoryItem.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await inventoryController.getLowStockItems(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch low stock items',
      });
    });
  });

  // ==================== SUBCONTRACTOR DEPOSIT ====================
  describe('subcontractorDeposit', () => {
    it('should deposit stock successfully', async () => {
      req.body = { itemId: 'item-1', subcontractorId: 'sub-1', quantity: 50 };
      InventoryItem.findByIdAndUpdate.mockResolvedValue({ _id: 'item-1' });

      await inventoryController.subcontractorDeposit(req, res);

      expect(InventoryItem.findByIdAndUpdate).toHaveBeenCalledWith('item-1', {
        $inc: { currentStock: 50 },
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Stock deposited successfully',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.body = { itemId: 'item-1', quantity: 50 };
      InventoryItem.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await inventoryController.subcontractorDeposit(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to deposit stock',
      });
    });
  });

  // ==================== GET SUBCONTRACTOR STOCK ====================
  describe('getSubcontractorStock', () => {
    it('should return subcontractor stock', async () => {
      req.query = { projectId: 'proj-1', departmentId: 'dept-1' };
      const mockItems = [{ _id: 'item-1', name: 'Cement' }];
      InventoryItem.find.mockResolvedValue(mockItems);

      await inventoryController.getSubcontractorStock(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith({
        projectId: 'proj-1',
        departmentId: 'dept-1',
      });
      expect(res.json).toHaveBeenCalledWith(mockItems);
    });

    it('should return all items without filters', async () => {
      InventoryItem.find.mockResolvedValue([]);

      await inventoryController.getSubcontractorStock(req, res);

      expect(InventoryItem.find).toHaveBeenCalledWith({});
    });

    it('should return 500 on internal server error', async () => {
      InventoryItem.find.mockRejectedValue(new Error('DB Error'));

      await inventoryController.getSubcontractorStock(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch stock',
      });
    });
  });
});
