
const express = require('express');
const router = express.Router();
const { getSprints, createSprint, addBugToSprint, getBacklog, deleteSprint } = require('../controllers/sprintController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getSprints);
router.post('/', protect, createSprint);
router.post('/add-bug', protect, addBugToSprint);
router.get('/backlog/:projectId', protect, getBacklog);
router.delete('/:id', protect, deleteSprint);

module.exports = router;
