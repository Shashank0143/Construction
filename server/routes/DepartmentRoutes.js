const router = require('express').Router();
const { DepartmentController, SubcontractorController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// Get department by ID
router.get('/:departmentId', authenticate, validateObjectId('departmentId'), DepartmentController.getDepartmentById);

// Update department
router.put('/:departmentId', authenticate, validateObjectId('departmentId'), DepartmentController.updateDepartment);

// Delete department
router.delete('/:departmentId', authenticate, validateObjectId('departmentId'), DepartmentController.deleteDepartment);

// Subcontractors in department
router.get('/:departmentId/subcontractors', authenticate, validateObjectId('departmentId'), SubcontractorController.getSubcontractors);

module.exports = router;