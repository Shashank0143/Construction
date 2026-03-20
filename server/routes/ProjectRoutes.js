const router = require('express').Router();
const { ProjectController, UserController, DepartmentController, MilestoneController, BOQController } = require('../controller');
const { authenticate, authorize, validateObjectId } = require('../middleware');

// Get all projects
router.get('/', authenticate, ProjectController.getProjects);

// Create project
router.post('/', authenticate, authorize('ADMIN', 'SUPERADMIN', 'MANAGER'), ProjectController.createProject);

// Get project by ID
router.get('/:projectId', authenticate, validateObjectId('projectId'), ProjectController.getProjectById);

// Update project
router.put('/:projectId', authenticate, validateObjectId('projectId'), ProjectController.updateProject);

// Delete project
router.delete('/:projectId', authenticate, authorize('ADMIN', 'SUPERADMIN'), validateObjectId('projectId'), ProjectController.deleteProject);

// Get project dashboard
router.get('/:projectId/dashboard', authenticate, validateObjectId('projectId'), ProjectController.getProjectDashboard);

// Get project reports
router.get('/:projectId/reports', authenticate, validateObjectId('projectId'), ProjectController.getProjectReports);

// Users in project
router.get('/:projectId/users', authenticate, validateObjectId('projectId'), UserController.getUsers);
router.post('/:projectId/user', authenticate, validateObjectId('projectId'), UserController.createUser);

// Departments in project
router.get('/:projectId/departments', authenticate, validateObjectId('projectId'), DepartmentController.getDepartments);
router.post('/:projectId/department', authenticate, validateObjectId('projectId'), DepartmentController.createDepartment);

// Milestones in project
router.get('/:projectId/milestones', authenticate, validateObjectId('projectId'), MilestoneController.getMilestones);
router.post('/:projectId/milestone', authenticate, validateObjectId('projectId'), MilestoneController.createMilestone);

// BOQ in project
router.get('/:projectId/boq', authenticate, validateObjectId('projectId'), BOQController.getBOQ);

module.exports = router;
