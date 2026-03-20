const router = require('express').Router();
const { MilestoneController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// Update milestone (POST for legacy support)
router.post('/update', authenticate, MilestoneController.updateMilestone);

// Delete milestone
router.delete('/:milestoneId', authenticate, validateObjectId('milestoneId'), MilestoneController.deleteMilestone);

module.exports = router;