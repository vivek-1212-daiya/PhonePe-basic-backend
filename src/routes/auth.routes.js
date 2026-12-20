const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controllers.js');
const authMiddleware= require('../middlewares/auth.middleware.js')


router.post('/register',authController.registerUser);
router.post('/login',authController.loginUser);
router.post('/set-mpin',authMiddleware.authUserMiddleware,authController.setUpMpin);
router.get('/profile',authMiddleware.authUserMiddleware,authController.getUserProfile);



module.exports = router;
