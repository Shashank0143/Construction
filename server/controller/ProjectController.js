const { Project, User, Department, Task, Milestone } = require('../models');

// Get all projects (filtered by organization)
exports.getProjects = async (req, res) => {
  try {
    const { status } = req.query;
    const organizationId = req.user?.organizationId;
    
    const filter = {};
    
    // Filter by organization for multi-tenancy
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    if (status) filter.status = status;

    const projects = await Project.find(filter)
      .populate('managerId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch projects'
    });
  }
};

// Get project by ID (with organization check)
exports.getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;
    const organizationId = req.user?.organizationId;
    
    const filter = { _id: projectId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    const project = await Project.findOne(filter)
      .populate('managerId', 'firstName lastName email phone');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project'
    });
  }
};

// Create project
exports.createProject = async (req, res) => {
  try {
    const projectData = req.body;
    const organizationId = req.user?.organizationId;
    
    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: 'Organization is required to create a project'
      });
    }
    
    const project = await Project.create({
      ...projectData,
      organizationId, // Assign to user's organization for multi-tenancy
      createdBy: req.user?.id
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project'
    });
  }
};

// Update project (with organization check)
exports.updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const updateData = req.body;
    const organizationId = req.user?.organizationId;
    
    // Build filter with organization check for security
    const filter = { _id: projectId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    // Don't allow changing organizationId
    delete updateData.organizationId;
    
    const project = await Project.findOneAndUpdate(
      filter,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project'
    });
  }
};

// Delete project (with organization check)
exports.deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const organizationId = req.user?.organizationId;
    
    // Build filter with organization check for security
    const filter = { _id: projectId };
    if (organizationId) {
      filter.organizationId = organizationId;
    }
    
    const project = await Project.findOneAndDelete(filter);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project'
    });
  }
};

// Get project dashboard
exports.getProjectDashboard = async (req, res) => {
  try {
    const { projectId } = req.params;

    const [
      project,
      totalUsers,
      totalDepartments,
      tasks,
      milestones
    ] = await Promise.all([
      Project.findById(projectId),
      User.countDocuments({ projectId, status: 'Active' }),
      Department.countDocuments({ projectId }),
      Task.find({ projectId }),
      Milestone.find({ projectId })
    ]);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const activeTasks = tasks.filter(t => t.status !== 'Done' && t.status !== 'Cancelled').length;
    const completedTasks = tasks.filter(t => t.status === 'Done').length;

    const dashboard = {
      projectName: project.name,
      status: project.status,
      progress: project.progress,
      totalUsers,
      totalDepartments,
      activeTasks,
      completedTasks,
      totalTasks: tasks.length,
      budget: project.budget,
      spent: project.spent,
      budgetUsed: project.budget > 0 ? Math.round((project.spent / project.budget) * 100) : 0,
      startDate: project.startDate,
      endDate: project.endDate,
      milestonesCompleted: milestones.filter(m => m.status === 'Completed').length,
      totalMilestones: milestones.length
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard'
    });
  }
};

// Get project reports
exports.getProjectReports = async (req, res) => {
  try {
    const { projectId } = req.params;

    // This would typically generate various reports
    // For now, return basic project stats
    const [users, tasks, milestones] = await Promise.all([
      User.find({ projectId }).select('role status'),
      Task.find({ projectId }),
      Milestone.find({ projectId })
    ]);

    const reports = {
      usersByRole: users.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
      }, {}),
      tasksByStatus: tasks.reduce((acc, t) => {
        acc[t.status] = (acc[t.status] || 0) + 1;
        return acc;
      }, {}),
      milestonesByStatus: milestones.reduce((acc, m) => {
        acc[m.status] = (acc[m.status] || 0) + 1;
        return acc;
      }, {})
    };

    res.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports'
    });
  }
};
