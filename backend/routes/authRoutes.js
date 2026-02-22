const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, getTeamMembers } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/team', protect, getTeamMembers);

module.exports = router;
