const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { guestMiddleware } = require('../helpers/auth.helper');

router.get('/login', guestMiddleware, authController.getLogin);
router.post('/login', guestMiddleware, authController.postLogin);
router.get('/register', guestMiddleware, authController.getRegister);
router.post('/register', guestMiddleware, authController.postRegister);
router.get('/logout', authController.logout);

module.exports = router;
