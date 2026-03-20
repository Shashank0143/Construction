const { Payroll, Attendance } = require('../models');
const payrollController = require('../controller/PayrollController');

// Mock dependencies
jest.mock('../models', () => ({
  Payroll: {
    find: jest.fn(),
    findById: jest.fn(),
    generatePayroll: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  },
  Attendance: {},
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

describe('PayrollController Unit Tests', () => {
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

  // ==================== GET PAYROLL ====================
  describe('getPayroll', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Payroll.find.mockReturnValue(chain);
      return chain;
    };

    it('should return payroll records without filters', async () => {
      const mockPayroll = [
        { _id: 'pay-1', netSalary: 50000 },
        { _id: 'pay-2', netSalary: 60000 },
      ];
      setupFindChain(mockPayroll);

      await payrollController.getPayroll(req, res);

      expect(Payroll.find).toHaveBeenCalledWith({});
      expect(res.json).toHaveBeenCalledWith(mockPayroll);
    });

    it('should filter by projectId', async () => {
      req.query = { projectId: 'proj-1' };
      setupFindChain([]);

      await payrollController.getPayroll(req, res);

      expect(Payroll.find).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'proj-1' })
      );
    });

    it('should parse YYYY-MM format for month', async () => {
      req.query = { month: '2026-03' };
      setupFindChain([]);

      await payrollController.getPayroll(req, res);

      expect(Payroll.find).toHaveBeenCalledWith(
        expect.objectContaining({ year: 2026, month: 3 })
      );
    });

    it('should parse separate month and year params', async () => {
      req.query = { month: '3', year: '2026' };
      setupFindChain([]);

      await payrollController.getPayroll(req, res);

      expect(Payroll.find).toHaveBeenCalledWith(
        expect.objectContaining({ month: 3, year: 2026 })
      );
    });

    it('should use current year when only month is provided', async () => {
      req.query = { month: '3' };
      setupFindChain([]);

      await payrollController.getPayroll(req, res);

      expect(Payroll.find).toHaveBeenCalledWith(
        expect.objectContaining({
          month: 3,
          year: new Date().getFullYear(),
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      Payroll.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await payrollController.getPayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch payroll',
      });
    });
  });

  // ==================== GET PAYROLL BY ID ====================
  describe('getPayrollById', () => {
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
      Payroll.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return payroll by ID', async () => {
      req.params = { payrollId: 'pay-1' };
      const mockPayroll = { _id: 'pay-1', netSalary: 50000 };
      setupFindByIdChain(mockPayroll);

      await payrollController.getPayrollById(req, res);

      expect(Payroll.findById).toHaveBeenCalledWith('pay-1');
      expect(res.json).toHaveBeenCalledWith(mockPayroll);
    });

    it('should return 404 if payroll not found', async () => {
      req.params = { payrollId: 'invalid-id' };
      setupFindByIdChain(null);

      await payrollController.getPayrollById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payroll record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { payrollId: 'pay-1' };
      Payroll.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await payrollController.getPayrollById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch payroll',
      });
    });
  });

  // ==================== GENERATE PAYROLL ====================
  describe('generatePayroll', () => {
    it('should return 400 if projectId or month is missing', async () => {
      req.body = { projectId: 'proj-1' }; // Missing month

      await payrollController.generatePayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Project ID and month are required',
      });
    });

    it('should return 400 if both are missing', async () => {
      req.body = {};

      await payrollController.generatePayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should generate payroll successfully', async () => {
      req.body = { projectId: 'proj-1', month: '2026-03' };
      const mockResult = {
        success: true,
        message: 'Payroll generated',
        data: [{ _id: 'pay-1' }],
      };
      Payroll.generatePayroll.mockResolvedValue(mockResult);

      await payrollController.generatePayroll(req, res);

      expect(Payroll.generatePayroll).toHaveBeenCalledWith(
        'proj-1',
        3,
        2026,
        'user-id-123'
      );
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 500 on internal server error', async () => {
      req.body = { projectId: 'proj-1', month: '2026-03' };
      Payroll.generatePayroll.mockRejectedValue(new Error('DB Error'));

      await payrollController.generatePayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to generate payroll',
      });
    });
  });

  // ==================== MARK PAYROLL PAID ====================
  describe('markPayrollPaid', () => {
    it('should mark payroll as paid successfully', async () => {
      req.params = { payrollId: 'pay-1' };
      req.body = { paymentMode: 'Bank Transfer', transactionId: 'TXN-001' };
      const mockUpdated = { _id: 'pay-1', status: 'Paid' };
      Payroll.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      await payrollController.markPayrollPaid(req, res);

      expect(Payroll.findByIdAndUpdate).toHaveBeenCalledWith(
        'pay-1',
        {
          $set: {
            status: 'Paid',
            paidAt: expect.any(Date),
            paymentMode: 'Bank Transfer',
            transactionId: 'TXN-001',
          },
        },
        { new: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Payroll marked as paid',
        data: mockUpdated,
      });
    });

    it('should return 404 if payroll not found', async () => {
      req.params = { payrollId: 'invalid-id' };
      req.body = {};
      Payroll.findByIdAndUpdate.mockResolvedValue(null);

      await payrollController.markPayrollPaid(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payroll record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { payrollId: 'pay-1' };
      req.body = {};
      Payroll.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await payrollController.markPayrollPaid(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update payroll',
      });
    });
  });

  // ==================== UPDATE PAYROLL ====================
  describe('updatePayroll', () => {
    it('should update payroll without recalculation', async () => {
      req.params = { payrollId: 'pay-1' };
      req.body = { remarks: 'Updated' };
      const populateChain = {
        populate: jest.fn().mockResolvedValue({ _id: 'pay-1', remarks: 'Updated' }),
      };
      Payroll.findByIdAndUpdate.mockReturnValue(populateChain);

      await payrollController.updatePayroll(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Payroll updated successfully',
        data: expect.any(Object),
      });
    });

    it('should recalculate totals when financial fields are updated', async () => {
      req.params = { payrollId: 'pay-1' };
      req.body = { allowances: 5000, bonus: 2000 };
      const existingPayroll = {
        _id: 'pay-1',
        earnedSalary: 40000,
        overtimeAmount: 3000,
        allowances: 2000,
        bonus: 0,
        pfDeduction: 4800,
        esiDeduction: 1500,
        taxDeduction: 5000,
        advanceDeduction: 0,
        otherDeductions: 0,
      };
      Payroll.findById.mockResolvedValue(existingPayroll);
      const populateChain = {
        populate: jest.fn().mockResolvedValue({ _id: 'pay-1' }),
      };
      Payroll.findByIdAndUpdate.mockReturnValue(populateChain);

      await payrollController.updatePayroll(req, res);

      expect(Payroll.findById).toHaveBeenCalledWith('pay-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Payroll updated successfully',
        data: expect.any(Object),
      });
    });

    it('should return 404 if payroll not found during update', async () => {
      req.params = { payrollId: 'invalid-id' };
      req.body = { remarks: 'Test' };
      const populateChain = {
        populate: jest.fn().mockResolvedValue(null),
      };
      Payroll.findByIdAndUpdate.mockReturnValue(populateChain);

      await payrollController.updatePayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payroll record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { payrollId: 'pay-1' };
      req.body = {};
      Payroll.findByIdAndUpdate.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await payrollController.updatePayroll(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update payroll',
      });
    });
  });

  // ==================== GET PAYROLL SUMMARY ====================
  describe('getPayrollSummary', () => {
    it('should return payroll summary', async () => {
      const mockPayrolls = [
        { netSalary: 50000, grossSalary: 60000, totalDeductions: 10000, status: 'Paid' },
        { netSalary: 45000, grossSalary: 55000, totalDeductions: 10000, status: 'Pending' },
        { netSalary: 48000, grossSalary: 58000, totalDeductions: 10000, status: 'Paid' },
      ];
      Payroll.find.mockResolvedValue(mockPayrolls);

      await payrollController.getPayrollSummary(req, res);

      expect(res.json).toHaveBeenCalledWith({
        totalEmployees: 3,
        totalNetPay: 143000,
        totalPaid: 2,
        totalPending: 1,
        totalGrossSalary: 173000,
        totalDeductions: 30000,
      });
    });

    it('should filter by projectId and month', async () => {
      req.query = { projectId: 'proj-1', month: '2026-03' };
      Payroll.find.mockResolvedValue([]);

      await payrollController.getPayrollSummary(req, res);

      expect(Payroll.find).toHaveBeenCalledWith(
        expect.objectContaining({
          projectId: 'proj-1',
          year: 2026,
          month: 3,
        })
      );
    });

    it('should return 500 on internal server error', async () => {
      Payroll.find.mockRejectedValue(new Error('DB Error'));

      await payrollController.getPayrollSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch summary',
      });
    });
  });

  // ==================== DOWNLOAD SALARY SLIP ====================
  describe('downloadSalarySlip', () => {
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
      Payroll.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return salary slip data', async () => {
      req.params = { payrollId: 'pay-1' };
      const mockPayroll = {
        _id: 'pay-1',
        netSalary: 50000,
        userId: { firstName: 'John', lastName: 'Doe' },
      };
      setupFindByIdChain(mockPayroll);

      await payrollController.downloadSalarySlip(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Salary slip data',
        data: mockPayroll,
      });
    });

    it('should return 404 if payroll not found', async () => {
      req.params = { payrollId: 'invalid-id' };
      setupFindByIdChain(null);

      await payrollController.downloadSalarySlip(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Payroll record not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { payrollId: 'pay-1' };
      Payroll.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await payrollController.downloadSalarySlip(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to generate salary slip',
      });
    });
  });
});
