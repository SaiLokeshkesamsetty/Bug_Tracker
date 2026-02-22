const express = require('express');
const router = express.Router();
const {
    getReportedBugs,
    getTesterMetrics,
    getTesterAssignments
} = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/reported-bugs', getReportedBugs);
router.get('/tester-metrics', authorize('Tester'), getTesterMetrics);
router.get('/tester-assignments', authorize('Tester'), getTesterAssignments);

module.exports = router;
