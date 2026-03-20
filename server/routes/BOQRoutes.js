const router = require('express').Router();
const { BOQController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// Create BOQ item
router.post('/', authenticate, BOQController.createBOQ);

// Update BOQ item
router.put('/:boqId', authenticate, validateObjectId('boqId'), BOQController.updateBOQ);

// Delete BOQ item
router.delete('/:boqId', authenticate, validateObjectId('boqId'), BOQController.deleteBOQ);

module.exports = router;