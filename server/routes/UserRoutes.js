const router = require('express').Router();
const { UserController } = require('../controller');
const { authenticate, authorize, validateObjectId } = require('../middleware');

// Get user by ID
router.get('/:userId', authenticate, validateObjectId('userId'), UserController.getUserById);

// Update user
router.put('/:userId', authenticate, validateObjectId('userId'), UserController.updateUser);

// Delete user
router.delete('/:userId', authenticate, authorize('ADMIN', 'SUPERADMIN'), validateObjectId('userId'), UserController.deleteUser);

// Change password
router.post('/:userId/change-password', authenticate, validateObjectId('userId'), UserController.changePassword);

module.exports = router;
