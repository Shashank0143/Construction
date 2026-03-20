const { Project, User, Department, Task, Milestone } = require('../models');
const projectController = require('../controller/ProjectController');

// Mock dependencies
jest.mock('../models', () => ({
  Project: {
    find: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
  User: {
    countDocuments: jest.fn(),
    find: jest.fn(),
  },
  Department: {
    countDocuments: jest.fn(),
  },
  Task: {
    find: jest.fn(),
  },
  Milestone: {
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

describe('ProjectController Unit Tests', () => {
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

  // ==================== GET PROJECTS ====================
  describe('getProjects', () => {
    const setupFindChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(resolvedValue),
      };
      Project.find.mockReturnValue(chain);
      return chain;
    };

    it('should return projects without filters', async () => {
      const mockProjects = [{ _id: 'proj-1', name: 'Project A' }];
      setupFindChain(mockProjects);

      await projectController.getProjects(req, res);

      expect(Project.find).toHaveBeenCalledWith({});
      expect(res.json).toHaveBeenCalledWith(mockProjects);
    });

    it('should filter projects by status', async () => {
      req.query = { status: 'Active' };
      setupFindChain([]);

      await projectController.getProjects(req, res);

      expect(Project.find).toHaveBeenCalledWith({ status: 'Active' });
    });

    it('should return 500 on internal server error', async () => {
      Project.find.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await projectController.getProjects(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch projects',
      });
    });
  });

  // ==================== GET PROJECT BY ID ====================
  describe('getProjectById', () => {
    const setupFindByIdChain = (resolvedValue) => {
      const chain = {
        populate: jest.fn().mockResolvedValue(resolvedValue),
      };
      Project.findById.mockReturnValue(chain);
      return chain;
    };

    it('should return project details if found', async () => {
      req.params = { projectId: 'proj-1' };
      const mockProject = { _id: 'proj-1', name: 'Project A' };
      setupFindByIdChain(mockProject);

      await projectController.getProjectById(req, res);

      expect(Project.findById).toHaveBeenCalledWith('proj-1');
      expect(res.json).toHaveBeenCalledWith(mockProject);
    });

    it('should return 404 if project not found', async () => {
      setupFindByIdChain(null);

      await projectController.getProjectById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Project not found',
      });
    });

    it('should return 500 on internal server error', async () => {
      Project.findById.mockImplementation(() => {
        throw new Error('DB Error');
      });

      await projectController.getProjectById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== CREATE PROJECT ====================
  describe('createProject', () => {
    it('should create a project successfully', async () => {
      req.body = { name: 'New Project', code: 'NP01' };
      const mockProject = { _id: 'proj-1', ...req.body, createdBy: 'user-id-123' };
      Project.create.mockResolvedValue(mockProject);

      await projectController.createProject(req, res);

      expect(Project.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'New Project', createdBy: 'user-id-123' })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Project created successfully',
        data: mockProject,
      });
    });

    it('should return 500 on creation error', async () => {
      Project.create.mockRejectedValue(new Error('Validation failed'));

      await projectController.createProject(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create project',
      });
    });
  });

  // ==================== UPDATE PROJECT ====================
  describe('updateProject', () => {
    it('should update a project successfully', async () => {
      req.params = { projectId: 'proj-1' };
      req.body = { status: 'Closed' };
      const mockProject = { _id: 'proj-1', status: 'Closed' };
      Project.findByIdAndUpdate.mockResolvedValue(mockProject);

      await projectController.updateProject(req, res);

      expect(Project.findByIdAndUpdate).toHaveBeenCalledWith(
        'proj-1',
        { $set: { status: 'Closed' } },
        { new: true, runValidators: true }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Project updated successfully',
        data: mockProject,
      });
    });

    it('should return 404 if project not found during update', async () => {
      Project.findByIdAndUpdate.mockResolvedValue(null);

      await projectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 500 on internal server error', async () => {
      Project.findByIdAndUpdate.mockRejectedValue(new Error('DB Error'));

      await projectController.updateProject(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // ==================== DELETE PROJECT ====================
  describe('deleteProject', () => {
    it('should delete a project successfully', async () => {
      req.params = { projectId: 'proj-1' };
      Project.findByIdAndDelete.mockResolvedValue({ _id: 'proj-1' });

      await projectController.deleteProject(req, res);

      expect(Project.findByIdAndDelete).toHaveBeenCalledWith('proj-1');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Project deleted successfully',
      });
    });

    it('should return 404 if project not found during deletion', async () => {
      Project.findByIdAndDelete.mockResolvedValue(null);

      await projectController.deleteProject(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // ==================== GET PROJECT DASHBOARD ====================
  describe('getProjectDashboard', () => {
    it('should return project dashboard stats if project found', async () => {
      req.params = { projectId: 'proj-1' };
      
      Project.findById.mockResolvedValue({
        _id: 'proj-1', name: 'Project A', status: 'Active', progress: 50, budget: 1000, spent: 400
      });
      User.countDocuments.mockResolvedValue(10);
      Department.countDocuments.mockResolvedValue(3);
      Task.find.mockResolvedValue([
        { status: 'Done' }, { status: 'Pending' }
      ]);
      Milestone.find.mockResolvedValue([
        { status: 'Completed' }, { status: 'Pending' }
      ]);

      await projectController.getProjectDashboard(req, res);

      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        projectName: 'Project A',
        totalUsers: 10,
        activeTasks: 1,
        completedTasks: 1,
        budgetUsed: 40,
        milestonesCompleted: 1
      }));
    });

    it('should return 404 if project not found for dashboard', async () => {
      Project.findById.mockResolvedValue(null);
      
      await projectController.getProjectDashboard(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // ==================== GET PROJECT REPORTS ====================
  describe('getProjectReports', () => {
    it('should return aggregated project reports', async () => {
      req.params = { projectId: 'proj-1' };
      
      User.find.mockReturnValue({
        select: jest.fn().mockResolvedValue([
          { role: 'ADMIN' }, { role: 'USER' }, { role: 'USER' }
        ])
      });
      Task.find.mockResolvedValue([
        { status: 'Done' }, { status: 'Pending' }, { status: 'Pending' }
      ]);
      Milestone.find.mockResolvedValue([
        { status: 'Completed' }
      ]);

      await projectController.getProjectReports(req, res);

      expect(res.json).toHaveBeenCalledWith({
        usersByRole: { ADMIN: 1, USER: 2 },
        tasksByStatus: { Done: 1, Pending: 2 },
        milestonesByStatus: { Completed: 1 }
      });
    });

    it('should return 500 on internal server error in reports', async () => {
      User.find.mockImplementation(() => { throw new Error('DB Error'); });

      await projectController.getProjectReports(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
