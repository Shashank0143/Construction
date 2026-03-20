const router = require('express').Router();
const { AuthController } = require('../controller');
const { authenticate } = require('../middleware');

// Public routes
router.post('/login', AuthController.login);
router.post('/admin-login', AuthController.adminLogin);
router.post('/signup', AuthController.signup);

// Protected routes
router.get('/me', authenticate, AuthController.getCurrentUser);
router.post('/logout', authenticate, AuthController.logout);

module.exports = router;
