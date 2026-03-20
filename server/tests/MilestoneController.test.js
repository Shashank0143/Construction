const { Milestone } = require('../models');
const milestoneController = require('../controller/MilestoneController');

// Mock dependencies
jest.mock('../models', () => ({
  Milestone: {
    find: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
  Project: {
    findByIdAndUpdate: jest.fn(),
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

describe('MilestoneController Unit Tests', () => {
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

  // ==================== GET MILESTONES ====================
  describe('getMilestones', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Milestone.find.mockReturnValue(chain);
      return chain;
    };

    it('should return milestones for a project', async () => {
      req.params = { projectId: 'proj-1' };
      const mockMilestones = [
        { _id: 'ms-1', name: 'Foundation', status: 'In Progress' },
        { _id: 'ms-2', name: 'Structure', status: 'Pending' },
      ];
      setupFindChain(mockMilestones);

      await milestoneController.getMilestones(req, res);

      expect(Milestone.find).toHaveBeenCalledWith({ projectId: 'proj-1' });
      expect(res.json).toHaveBeenCalledWith(mockMilestones);
    });

    it('should return empty array if no milestones', async () => {
      req.params = { projectId: 'proj-empty' };
      setupFindChain([]);

      await milestoneController.getMilestones(req, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it('should return 500 on internal server error', async () => {
      req.params = { projectId: 'proj-1' };
      Milestone.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await milestoneController.getMilestones(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch milestones',
      });
    });
  });

  // ==================== CREATE MILESTONE ====================
  describe('createMilestone', () => {
    it('should create a milestone successfully', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = {
        name: 'Foundation Complete',
        description: 'Complete foundation work',
        targetDate: '2026-06-01',
        status: 'Pending',
      };
      const mockMilestone = {
        _id: 'ms-1',
        ...req.body,
        projectId: 'proj-1',
        createdBy: 'user-id-123',
      };
      Milestone.create.mockResolvedValue(mockMilestone);

      await milestoneController.createMilestone(req, res);

      expect(Milestone.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Foundation Complete',
          projectId: 'proj-1',
          createdBy: 'user-id-123',
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Milestone created successfully',
        data: mockMilestone,
      });
    });

    it('should return 500 on creation error', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { name: 'Test Milestone' };
      Milestone.create.mockRejectedValue(new Error('Validation Error'));

      await milestoneController.createMilestone(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create milestone',
      });
    });
  });

  // ==================== UPDATE MILESTONE ====================
  describe('updateMilestone', () => {
    it('should update a milestone successfully', async () => {
      req.params = { milestoneId: 'ms-1' };
      req.body = { status: 'Completed' };
      const mockUpdated = { _id: 'ms-1', status: 'Completed', projectId: 'proj-1' };
      Milestone.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      // Mock the Project update and Milestone.find for progress calc
      const { Project } = require('../models');
      Milestone.find.mockReturnValue({
        sort: undefined,
      });
      // Direct resolve for the second Milestone.find call (for progress calc)
      Milestone.find.mockResolvedValue([
        { status: 'Completed' },
        { status: 'Completed' },
        { status: 'In Progress' },
      ]);
      Project.findByIdAndUpdate.mockResolvedValue({});

      await milestoneController.updateMilestone(req, res);

      expect(Milestone.findByIdAndUpdate).toHaveBeenCalledWith(
        'ms-1',
        { $set: { status: 'Completed' } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Milestone updated successfully',
        data: mockUpdated,
      });
    });

    it('should use milestoneId from body if not in params', async () => {
      req.params = {};
      req.body = { milestoneId: 'ms-1', status: 'Completed' };
      const mockUpdated = { _id: 'ms-1', status: 'Completed', projectId: 'proj-1' };
      Milestone.findByIdAndUpdate.mockResolvedValue(mockUpdated);

      const { Project } = require('../models');
      Milestone.find.mockResolvedValue([{ status: 'Completed' }]);
      Project.findByIdAndUpdate.mockResolvedValue({});

      await milestoneController.updateMilestone(req, res);

      expect(Milestone.findByIdAndUpdate).toHaveBeenCalledWith(
        'ms-1',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should return 404 if milestone not found', async () => {
      req.params = { milestoneId: 'invalid-id' };
      req.body = { status: 'Completed' };
      Milestone.findByIdAndUpdate.mockResolvedValue(null);

      await milestoneController.updateMilestone(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Milestone not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { milestoneId: 'ms-1' };
      req.body = {};
      Milestone.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await milestoneController.updateMilestone(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to update milestone',
      });
    });
  });

  // ==================== DELETE MILESTONE ====================
  describe('deleteMilestone', () => {
    it('should delete a milestone successfully', async () => {
      req.params = { milestoneId: 'ms-1' };
      Milestone.findByIdAndDelete.mockResolvedValue({ _id: 'ms-1' });

      await milestoneController.deleteMilestone(req, res);

      expect(Milestone.findByIdAndDelete).toHaveBeenCalledWith('ms-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Milestone deleted successfully',
      });
    });

    it('should return 404 if milestone not found', async () => {
      req.params = { milestoneId: 'invalid-id' };
      Milestone.findByIdAndDelete.mockResolvedValue(null);

      await milestoneController.deleteMilestone(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Milestone not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      req.params = { milestoneId: 'ms-1' };
      Milestone.findByIdAndDelete.mockRejectedValue(new Error('DB Error'));

      await milestoneController.deleteMilestone(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to delete milestone',
      });
    });
  });
});
