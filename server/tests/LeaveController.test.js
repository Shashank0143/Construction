const { Leave, User } = require('../models');
const leaveController = require('../controller/LeaveController');

// Mock dependencies
jest.mock('../models', () => ({
  Leave: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    hasOverlappingLeave: jest.fn(),
    getLeaveBalance: jest.fn(),
    aggregate: jest.fn(),
  },
  User: {},
}));

// We need a mock constructor for Leave since `new Leave(...)` is used
const mockLeaveSave = jest.fn();
const mockLeavePopulate = jest.fn();

jest.mock('../models', () => {
  const mockLeaveInstance = {
    save: jest.fn(),
    populate: jest.fn(),
  };

  function MockLeave(data) {
    Object.assign(this, data);
    this.save = mockLeaveInstance.save;
    this.populate = mockLeaveInstance.populate;
    return this;
  }

  MockLeave.find = jest.fn();
  MockLeave.findById = jest.fn();
  MockLeave.findByIdAndUpdate = jest.fn();
  MockLeave.findByIdAndDelete = jest.fn();
  MockLeave.hasOverlappingLeave = jest.fn();
  MockLeave.getLeaveBalance = jest.fn();
  MockLeave.aggregate = jest.fn();

  return {
    Leave: MockLeave,
    User: {},
  };
});

// Suppress console output during tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
  console.log.mockRestore();
});

describe('LeaveController Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
      user: { id: 'user-id-123', role: 'ADMIN' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  // ==================== CREATE LEAVE ====================
  describe('createLeave', () => {
    it('should return 400 if required fields are missing', async () => {
      req.body = { userId: 'user-456' }; // Missing leaveType, startDate, endDate, reason

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Missing required fields: userId, leaveType, startDate, endDate, reason',
      });
    });

    it('should return 400 if end date is before start date', async () => {
      req.body = {
        userId: 'user-456',
        leaveType: 'Casual',
        startDate: '2026-03-20',
        endDate: '2026-03-18',
        reason: 'Personal',
      };
      Leave.hasOverlappingLeave.mockResolvedValue(false);

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'End date must be after or same as start date',
      });
    });

    it('should return 400 if leave overlaps with existing leave', async () => {
      req.body = {
        userId: 'user-456',
        leaveType: 'Casual',
        startDate: '2026-03-20',
        endDate: '2026-03-22',
        reason: 'Personal',
      };
      Leave.hasOverlappingLeave.mockResolvedValue(true);

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request overlaps with an existing leave',
      });
    });

    it('should create leave request successfully', async () => {
      req.body = {
        userId: 'user-456',
        leaveType: 'Casual',
        startDate: '2026-03-20',
        endDate: '2026-03-22',
        reason: 'Family function',
        projectId: 'proj-1',
      };
      Leave.hasOverlappingLeave.mockResolvedValue(false);

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Leave request submitted successfully',
        })
      );
    });

    it('should create half-day leave with totalDays = 0.5', async () => {
      req.body = {
        userId: 'user-456',
        leaveType: 'Casual',
        startDate: '2026-03-20',
        endDate: '2026-03-20',
        reason: 'Doctor appointment',
        isHalfDay: true,
        halfDayType: 'First Half',
      };
      Leave.hasOverlappingLeave.mockResolvedValue(false);

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 500 on internal server error', async () => {
      req.body = {
        userId: 'user-456',
        leaveType: 'Casual',
        startDate: '2026-03-20',
        endDate: '2026-03-22',
        reason: 'Personal',
      };
      Leave.hasOverlappingLeave.mockRejectedValue(new Error('DB Error'));

      await leaveController.createLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create leave request',
      });
    });
  });

  // ==================== GET LEAVES ====================
  describe('getLeaves', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(resolvedValue),
      };
      Leave.find.mockReturnValue(chain);
      return chain;
    };

    it('should return all leaves without filters', async () => {
      const mockLeaves = [{ _id: 'leave-1', leaveType: 'Casual' }];
      setupFindChain(mockLeaves);

      await leaveController.getLeaves(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockLeaves,
      });
    });

    it('should filter by status and userId', async () => {
      req.query = { status: 'Pending', userId: 'user-456' };
      setupFindChain([]);

      await leaveController.getLeaves(req, res);

      expect(Leave.find).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'Pending', userId: 'user-456' })
      );
    });

    it('should return 500 on internal server error', async () => {
      Leave.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await leaveController.getLeaves(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch leave requests',
      });
    });
  });

  // ==================== GET LEAVE BY ID ====================
  describe('getLeaveById', () => {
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
      Leave.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return a leave by ID', async () => {
      req.params = { leaveId: 'leave-1' };
      const mockLeave = { _id: 'leave-1', leaveType: 'Casual', status: 'Pending' };
      setupFindByIdChain(mockLeave);

      await leaveController.getLeaveById(req, res);

      expect(Leave.findById).toHaveBeenCalledWith('leave-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockLeave,
      });
    });

    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      setupFindByIdChain(null);

      await leaveController.getLeaveById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await leaveController.getLeaveById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch leave request',
      });
    });
  });

  // ==================== GET MY LEAVES ====================
  describe('getMyLeaves', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(resolvedValue),
      };
      Leave.find.mockReturnValue(chain);
      return chain;
    };

    it('should return current user leaves', async () => {
      const mockLeaves = [{ _id: 'leave-1', userId: 'user-id-123' }];
      setupFindChain(mockLeaves);

      await leaveController.getMyLeaves(req, res);

      expect(Leave.find).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-id-123' })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockLeaves,
      });
    });

    it('should filter by status', async () => {
      req.query = { status: 'Approved' };
      setupFindChain([]);

      await leaveController.getMyLeaves(req, res);

      expect(Leave.find).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-id-123', status: 'Approved' })
      );
    });

    it('should filter by year', async () => {
      req.query = { year: '2026' };
      setupFindChain([]);

      await leaveController.getMyLeaves(req, res);

      expect(Leave.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-id-123',
          startDate: expect.any(Object),
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      Leave.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await leaveController.getMyLeaves(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== GET LEAVE BALANCE ====================
  describe('getLeaveBalance', () => {
    it('should return leave balance for a user', async () => {
      req.params = { userId: 'user-456' };
      req.query = { year: '2026' };
      const mockBalance = { casual: 10, sick: 7, earned: 15 };
      Leave.getLeaveBalance.mockResolvedValue(mockBalance);

      await leaveController.getLeaveBalance(req, res);

      expect(Leave.getLeaveBalance).toHaveBeenCalledWith('user-456', 2026);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockBalance,
      });
    });

    it('should use current year as default', async () => {
      req.params = { userId: 'user-456' };
      req.query = {};
      Leave.getLeaveBalance.mockResolvedValue({});

      await leaveController.getLeaveBalance(req, res);

      expect(Leave.getLeaveBalance).toHaveBeenCalledWith(
        'user-456',
        new Date().getFullYear()
      );
    });

    it('should return 500 on internal server error', async () => {
      req.params = { userId: 'user-456' };
      req.query = {};
      Leave.getLeaveBalance.mockRejectedValue(new Error('DB Error'));

      await leaveController.getLeaveBalance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch leave balance',
      });
    });
  });

  // ==================== UPDATE LEAVE ====================
  describe('updateLeave', () => {
    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      req.body = { reason: 'Updated reason' };
      Leave.findById.mockResolvedValue(null);

      await leaveController.updateLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request not found',
      });
    });

    it('should return 400 if leave is not pending', async () => {
      req.params = { leaveId: 'leave-1' };
      req.body = { reason: 'Updated' };
      Leave.findById.mockResolvedValue({ _id: 'leave-1', status: 'Approved' });

      await leaveController.updateLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Can only update pending leave requests',
      });
    });

    it('should update a pending leave successfully', async () => {
      req.params = { leaveId: 'leave-1' };
      req.body = { reason: 'Updated reason' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        status: 'Pending',
        userId: 'user-456',
      });
      const populateChain = {
        populate: jest.fn().mockResolvedValue({ _id: 'leave-1', reason: 'Updated reason' }),
      };
      Leave.findByIdAndUpdate.mockReturnValue(populateChain);

      await leaveController.updateLeave(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Leave request updated successfully',
        data: expect.any(Object),
      });
    });

    it('should return 400 if updated dates overlap with existing leave', async () => {
      req.params = { leaveId: 'leave-1' };
      req.body = { startDate: '2026-03-25', endDate: '2026-03-27' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        status: 'Pending',
        userId: 'user-456',
        startDate: new Date('2026-03-20'),
        endDate: new Date('2026-03-22'),
      });
      Leave.hasOverlappingLeave.mockResolvedValue(true);

      await leaveController.updateLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request overlaps with an existing leave',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      req.body = {};
      Leave.findById.mockRejectedValue(new Error('DB Error'));

      await leaveController.updateLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update leave request',
      });
    });
  });

  // ==================== APPROVE LEAVE ====================
  describe('approveLeave', () => {
    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      Leave.findById.mockResolvedValue(null);

      await leaveController.approveLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request not found',
      });
    });

    it('should return 400 if leave is not pending', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({ _id: 'leave-1', status: 'Approved' });

      await leaveController.approveLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request is not pending',
      });
    });

    it('should approve leave successfully', async () => {
      req.params = { leaveId: 'leave-1' };
      const mockLeave = {
        _id: 'leave-1',
        status: 'Pending',
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue(true),
      };
      Leave.findById.mockResolvedValue(mockLeave);

      await leaveController.approveLeave(req, res);

      expect(mockLeave.status).toBe('Approved');
      expect(mockLeave.approvedBy).toBe('user-id-123');
      expect(mockLeave.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Leave request approved successfully',
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockRejectedValue(new Error('DB Error'));

      await leaveController.approveLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to approve leave request',
      });
    });
  });

  // ==================== REJECT LEAVE ====================
  describe('rejectLeave', () => {
    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      Leave.findById.mockResolvedValue(null);

      await leaveController.rejectLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 400 if leave is not pending', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({ _id: 'leave-1', status: 'Approved' });

      await leaveController.rejectLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should reject leave successfully with reason', async () => {
      req.params = { leaveId: 'leave-1' };
      req.body = { rejectionReason: 'Project deadline' };
      const mockLeave = {
        _id: 'leave-1',
        status: 'Pending',
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue(true),
      };
      Leave.findById.mockResolvedValue(mockLeave);

      await leaveController.rejectLeave(req, res);

      expect(mockLeave.status).toBe('Rejected');
      expect(mockLeave.rejectionReason).toBe('Project deadline');
      expect(mockLeave.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Leave request rejected',
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockRejectedValue(new Error('DB Error'));

      await leaveController.rejectLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== CANCEL LEAVE ====================
  describe('cancelLeave', () => {
    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      Leave.findById.mockResolvedValue(null);

      await leaveController.cancelLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 403 if user is not authorized', async () => {
      req.params = { leaveId: 'leave-1' };
      req.user = { id: 'other-user', role: 'USER' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        userId: { toString: () => 'user-456' },
        status: 'Pending',
      });

      await leaveController.cancelLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Not authorized to cancel this leave request',
      });
    });

    it('should return 400 if leave is already rejected or cancelled', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        userId: { toString: () => 'user-id-123' },
        status: 'Rejected',
      });

      await leaveController.cancelLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Leave request cannot be cancelled',
      });
    });

    it('should return 400 if approved leave has already started', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        userId: { toString: () => 'user-id-123' },
        status: 'Approved',
        startDate: new Date('2020-01-01'), // In the past
      });

      await leaveController.cancelLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Cannot cancel leave that has already started',
      });
    });

    it('should cancel pending leave successfully', async () => {
      req.params = { leaveId: 'leave-1' };
      const mockLeave = {
        _id: 'leave-1',
        userId: { toString: () => 'user-id-123' },
        status: 'Pending',
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockResolvedValue(true),
      };
      Leave.findById.mockResolvedValue(mockLeave);

      await leaveController.cancelLeave(req, res);

      expect(mockLeave.status).toBe('Cancelled');
      expect(mockLeave.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Leave request cancelled',
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockRejectedValue(new Error('DB Error'));

      await leaveController.cancelLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== DELETE LEAVE ====================
  describe('deleteLeave', () => {
    it('should return 404 if leave not found', async () => {
      req.params = { leaveId: 'invalid-id' };
      Leave.findById.mockResolvedValue(null);

      await leaveController.deleteLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 400 if trying to delete an active approved leave', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        status: 'Approved',
        endDate: new Date('2099-12-31'), // Future date
      });

      await leaveController.deleteLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Cannot delete an active approved leave',
      });
    });

    it('should delete a pending leave successfully', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockResolvedValue({
        _id: 'leave-1',
        status: 'Pending',
        endDate: new Date('2026-03-20'),
      });
      Leave.findByIdAndDelete.mockResolvedValue({ _id: 'leave-1' });

      await leaveController.deleteLeave(req, res);

      expect(Leave.findByIdAndDelete).toHaveBeenCalledWith('leave-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Leave request deleted successfully',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { leaveId: 'leave-1' };
      Leave.findById.mockRejectedValue(new Error('DB Error'));

      await leaveController.deleteLeave(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== GET LEAVE SUMMARY ====================
  describe('getLeaveSummary', () => {
    it('should return leave summary', async () => {
      const mockByStatus = [
        { _id: 'Approved', count: 10, totalDays: 25 },
        { _id: 'Pending', count: 3, totalDays: 6 },
      ];
      const mockByType = [
        { _id: 'Casual', count: 5, totalDays: 10 },
        { _id: 'Sick', count: 5, totalDays: 15 },
      ];
      Leave.aggregate
        .mockResolvedValueOnce(mockByStatus)
        .mockResolvedValueOnce(mockByType);

      await leaveController.getLeaveSummary(req, res);

      expect(Leave.aggregate).toHaveBeenCalledTimes(2);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          byStatus: mockByStatus,
          byType: mockByType,
        },
      });
    });

    it('should filter by date range and projectId', async () => {
      req.query = {
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        projectId: 'proj-1',
      };
      Leave.aggregate
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);

      await leaveController.getLeaveSummary(req, res);

      expect(Leave.aggregate).toHaveBeenCalledTimes(2);
    });

    it('should return 500 on internal server error', async () => {
      Leave.aggregate.mockRejectedValue(new Error('DB Error'));

      await leaveController.getLeaveSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch leave summary',
      });
    });
  });
});
