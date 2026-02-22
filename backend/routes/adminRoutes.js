const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, updateUser, deleteUser, getSystemMetrics, getUserBugs, getCriticalUserBugs } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);
router.use(authorize('Admin'));

router.get('/users', getAllUsers);
router.post('/create-user', createUser);
router.put('/update-user/:id', updateUser);
router.delete('/delete-user/:id', deleteUser);
router.get('/system-metrics', getSystemMetrics);

// Bug Management Routes
router.get('/user-bugs', getUserBugs);
router.get('/user-critical-bugs', getCriticalUserBugs);

module.exports = router;
