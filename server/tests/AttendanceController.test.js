const { Attendance } = require('../models');
const attendanceController = require('../controller/AttendanceController');

// Mock dependencies
jest.mock('../models', () => ({
  Attendance: {
    checkIn: jest.fn(),
    checkOut: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    getMonthlySummary: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

// Suppress console output during tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => { });
  jest.spyOn(console, 'log').mockImplementation(() => { });
});

afterAll(() => {
  console.error.mockRestore();
  console.log.mockRestore();
});

describe('AttendanceController Unit Tests', () => {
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
    jest.spyOn(console, 'error').mockImplementation(() => { });
    jest.spyOn(console, 'log').mockImplementation(() => { });
  });

  // ==================== CHECK-IN ====================
  describe('checkIn', () => {
    it('should check in successfully', async () => {
      req.body = {
        latitude: 28.6139,
        longitude: 77.2090,
        address: '123 Main St',
        selfieUrl: 'https://example.com/selfie.jpg',
        deviceInfo: 'iPhone 15',
      };
      const mockResult = {
        success: true,
        message: 'Checked in successfully',
        data: { _id: 'att-1', userId: 'user-id-123', status: 'Present' },
      };
      Attendance.checkIn.mockResolvedValue(mockResult);

      await attendanceController.checkIn(req, res);

      expect(Attendance.checkIn).toHaveBeenCalledWith('user-id-123', {
        latitude: 28.6139,
        longitude: 77.2090,
        address: '123 Main St',
        selfieUrl: 'https://example.com/selfie.jpg',
        deviceInfo: 'iPhone 15',
      });
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 400 if check-in fails', async () => {
      req.body = {};
      Attendance.checkIn.mockResolvedValue({
        success: false,
        message: 'Already checked in today',
      });

      await attendanceController.checkIn(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Already checked in today',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.body = {};
      Attendance.checkIn.mockRejectedValue(new Error('DB Error'));

      await attendanceController.checkIn(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to check in',
      });
    });
  });

  // ==================== CHECK-OUT ====================
  describe('checkOut', () => {
    it('should check out successfully', async () => {
      req.body = {
        latitude: 28.6139,
        longitude: 77.2090,
        address: '123 Main St',
        selfieUrl: 'https://example.com/selfie2.jpg',
        deviceInfo: 'iPhone 15',
      };
      const mockResult = {
        success: true,
        message: 'Checked out successfully',
        data: { _id: 'att-1', userId: 'user-id-123' },
      };
      Attendance.checkOut.mockResolvedValue(mockResult);

      await attendanceController.checkOut(req, res);

      expect(Attendance.checkOut).toHaveBeenCalledWith('user-id-123', {
        latitude: 28.6139,
        longitude: 77.2090,
        address: '123 Main St',
        selfieUrl: 'https://example.com/selfie2.jpg',
        deviceInfo: 'iPhone 15',
      });
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 400 if check-out fails', async () => {
      req.body = {};
      Attendance.checkOut.mockResolvedValue({
        success: false,
        message: 'No check-in found',
      });

      await attendanceController.checkOut(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 500 on internal server error', async () => {
      req.body = {};
      Attendance.checkOut.mockRejectedValue(new Error('DB Error'));

      await attendanceController.checkOut(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to check out',
      });
    });
  });

  // ==================== GET TODAY ATTENDANCE ====================
  describe('getTodayAttendance', () => {
    it('should return today attendance', async () => {
      const mockAttendance = {
        _id: 'att-1',
        userId: 'user-id-123',
        status: 'Present',
      };
      Attendance.findOne.mockResolvedValue(mockAttendance);

      await attendanceController.getTodayAttendance(req, res);

      expect(Attendance.findOne).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-id-123',
          attendanceDate: expect.any(Object),
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAttendance,
      });
    });

    it('should return null data if no attendance today', async () => {
      Attendance.findOne.mockResolvedValue(null);

      await attendanceController.getTodayAttendance(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: null,
      });
    });

    it('should return 500 on internal server error', async () => {
      Attendance.findOne.mockRejectedValue(new Error('DB Error'));

      await attendanceController.getTodayAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch attendance',
      });
    });
  });

  // ==================== GET ATTENDANCE HISTORY ====================
  describe('getAttendanceHistory', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(resolvedValue),
      };
      Attendance.find.mockReturnValue(chain);
      return chain;
    };

    it('should return attendance history with default limit', async () => {
      const mockHistory = [
        { _id: 'att-1', status: 'Present' },
        { _id: 'att-2', status: 'Absent' },
      ];
      setupFindChain(mockHistory);

      await attendanceController.getAttendanceHistory(req, res);

      expect(Attendance.find).toHaveBeenCalledWith({ userId: 'user-id-123' });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockHistory,
      });
    });

    it('should filter by date range', async () => {
      req.query = {
        startDate: '2026-01-01',
        endDate: '2026-01-31',
        limit: '10',
      };
      setupFindChain([]);

      await attendanceController.getAttendanceHistory(req, res);

      expect(Attendance.find).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-id-123',
          attendanceDate: expect.any(Object),
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      Attendance.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await attendanceController.getAttendanceHistory(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch attendance history',
      });
    });
  });

  // ==================== GET MONTHLY SUMMARY ====================
  describe('getMonthlySummary', () => {
    it('should return monthly summary with provided month and year', async () => {
      req.query = { month: '3', year: '2026' };
      const mockResult = { totalPresent: 20, totalAbsent: 2 };
      Attendance.getMonthlySummary.mockResolvedValue(mockResult);

      await attendanceController.getMonthlySummary(req, res);

      expect(Attendance.getMonthlySummary).toHaveBeenCalledWith('user-id-123', 3, 2026);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should use current month/year as defaults', async () => {
      req.query = {};
      Attendance.getMonthlySummary.mockResolvedValue({});

      await attendanceController.getMonthlySummary(req, res);

      expect(Attendance.getMonthlySummary).toHaveBeenCalledWith(
        'user-id-123',
        expect.any(Number),
        expect.any(Number)
      );
    });

    it('should return 500 on internal server error', async () => {
      req.query = {};
      Attendance.getMonthlySummary.mockRejectedValue(new Error('DB Error'));

      await attendanceController.getMonthlySummary(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch monthly summary',
      });
    });
  });

  // ==================== GET ATTENDANCE (ADMIN) ====================
  describe('getAttendance', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Attendance.find.mockReturnValue(chain);
      return chain;
    };

    it('should return attendance for a specific date', async () => {
      req.query = { date: '2026-03-19' };
      const mockData = [{ _id: 'att-1', userId: 'u1' }];
      setupFindChain(mockData);

      await attendanceController.getAttendance(req, res);

      expect(Attendance.find).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockData);
    });

    it('should filter by projectId', async () => {
      req.query = { projectId: 'proj-1' };
      setupFindChain([]);

      await attendanceController.getAttendance(req, res);

      expect(Attendance.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1' })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.query = {};
      Attendance.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await attendanceController.getAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch attendance',
      });
    });
  });

  // ==================== GET ATTENDANCE BY RANGE ====================
  describe('getAttendanceByRange', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Attendance.find.mockReturnValue(chain);
      return chain;
    };

    it('should return attendance by date range', async () => {
      req.query = { startDate: '2026-03-01', endDate: '2026-03-31' };
      const mockData = [{ _id: 'att-1' }];
      setupFindChain(mockData);

      await attendanceController.getAttendanceByRange(req, res);

      expect(res.json).toHaveBeenCalledWith(mockData);
    });

    it('should filter by projectId', async () => {
      req.query = { projectId: 'proj-1', startDate: '2026-03-01' };
      setupFindChain([]);

      await attendanceController.getAttendanceByRange(req, res);

      expect(Attendance.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1' })
      );
    });

    it('should return 500 on internal server error', async () => {
      req.query = {};
      Attendance.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await attendanceController.getAttendanceByRange(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== ADD MANUAL ATTENDANCE ====================
  describe('addManualAttendance', () => {
    it('should add manual attendance successfully', async () => {
      req.body = {
        userId: 'user-456',
        attendanceDate: '2026-03-19',
        status: 'Present',
        checkInTime: '2026-03-19T09:00:00Z',
        checkOutTime: '2026-03-19T18:00:00Z',
        remarks: 'Manual entry',
      };
      const mockAttendance = { _id: 'att-1', ...req.body };
      Attendance.findOneAndUpdate.mockResolvedValue(mockAttendance);

      await attendanceController.addManualAttendance(req, res);

      expect(Attendance.findOneAndUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-456' }),
        expect.objectContaining({ $set: expect.any(Object) }),
        { upsert: true, new: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Attendance recorded successfully',
        data: mockAttendance,
      });
    });

    it('should return 500 on internal server error', async () => {
      req.body = { userId: 'user-456', attendanceDate: '2026-03-19' };
      Attendance.findOneAndUpdate.mockRejectedValue(new Error('DB Error'));

      await attendanceController.addManualAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to add attendance',
      });
    });
  });

  // ==================== UPDATE ATTENDANCE ====================
  describe('updateAttendance', () => {
    it('should update attendance successfully', async () => {
      req.params = { attendanceId: 'att-1' };
      req.body = { status: 'Late' };
      const mockUpdated = { _id: 'att-1', status: 'Late' };
      Attendance.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await attendanceController.updateAttendance(req, res);

      expect(Attendance.findByIdAndUpdate).toHaveBeenCalledWith(
        'att-1',
        { $set: { status: 'Late' } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Attendance updated successfully',
        data: mockUpdated,
      });
    });

    it('should return 404 if attendance not found', async () => {
      req.params = { attendanceId: 'invalid-id' };
      req.body = { status: 'Late' };
      Attendance.findByIdAndUpdate.mockResolvedValue(null);

      await attendanceController.updateAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Attendance record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { attendanceId: 'att-1' };
      req.body = {};
      Attendance.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await attendanceController.updateAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update attendance',
      });
    });
  });

  // ==================== DELETE ATTENDANCE ====================
  describe('deleteAttendance', () => {
    it('should delete attendance successfully', async () => {
      req.params = { attendanceId: 'att-1' };
      Attendance.findByIdAndDelete.mockResolvedValue({ _id: 'att-1' });

      await attendanceController.deleteAttendance(req, res);

      expect(Attendance.findByIdAndDelete).toHaveBeenCalledWith('att-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Attendance deleted successfully',
      });
    });

    it('should return 404 if attendance not found', async () => {
      req.params = { attendanceId: 'invalid-id' };
      Attendance.findByIdAndDelete.mockResolvedValue(null);

      await attendanceController.deleteAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Attendance record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { attendanceId: 'att-1' };
      Attendance.findByIdAndDelete.mockRejectedValue(new Error('DB Error'));

      await attendanceController.deleteAttendance(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to delete attendance',
      });
    });
  });

  // ==================== GET USER ATTENDANCE SUMMARY ====================
  describe('getUserAttendanceSummary', () => {
    it('should return user summary with provided month', async () => {
      req.params = { userId: 'user-456' };
      req.query = { month: '3' };
      const mockResult = { totalPresent: 18, totalAbsent: 3 };
      Attendance.getMonthlySummary.mockResolvedValue(mockResult);

      await attendanceController.getUserAttendanceSummary(req, res);

      expect(Attendance.getMonthlySummary).toHaveBeenCalledWith(
        'user-456',
        3,
        expect.any(Number)
      );
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should use current month as default', async () => {
      req.params = { userId: 'user-456' };
      req.query = {};
      Attendance.getMonthlySummary.mockResolvedValue({});

      await attendanceController.getUserAttendanceSummary(req, res);

      expect(Attendance.getMonthlySummary).toHaveBeenCalledWith(
        'user-456',
        expect.any(Number),
        expect.any(Number)
      );
    });

    it('should return 500 on internal server error', async () => {
      req.params = { userId: 'user-456' };
      req.query = {};
      Attendance.getMonthlySummary.mockRejectedValue(new Error('DB Error'));

      await attendanceController.getUserAttendanceSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch summary',
      });
    });
  });
});
