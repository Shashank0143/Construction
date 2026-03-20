const router = require('express').Router();
const { SubcontractorController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// Get subcontractor by ID
router.get('/:subcontractorId', authenticate, validateObjectId('subcontractorId'), SubcontractorController.getSubcontractorById);

// Update subcontractor
router.put('/:subcontractorId', authenticate, validateObjectId('subcontractorId'), SubcontractorController.updateSubcontractor);

// Delete subcontractor
router.delete('/:subcontractorId', authenticate, validateObjectId('subcontractorId'), SubcontractorController.deleteSubcontractor);

module.exports = router;