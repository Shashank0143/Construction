const express = require('express');
const router = express.Router();
const UnitController = require('../controller/UnitController');
const { authenticate } = require('../middleware');
const { validateObjectId } = require('../middleware/validation');

// Get units by project
router.get('/project/:projectId/units', authenticate, validateObjectId('projectId'), UnitController.getUnits);

// Get unit by ID
router.get('/unit/:unitId', authenticate, validateObjectId('unitId'), UnitController.getUnitById);

// Create unit
router.post('/project/:projectId/unit', authenticate, validateObjectId('projectId'), UnitController.createUnit);

// Update unit
router.put('/unit/:unitId', authenticate, validateObjectId('unitId'), UnitController.updateUnit);

// Delete unit
router.delete('/unit/:unitId', authenticate, validateObjectId('unitId'), UnitController.deleteUnit);

module.exports = router;
