const express = require('express');
const router = express.Router();
const {
    getAllBugs,
    createBug,
    updateBugStatus,
    assignBug,
    getMyBugs,
    deleteBug,
    getBugById
} = require('../controllers/bugController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getAllBugs);
router.post('/', createBug); // Users, Testers, Admins can create
router.get('/my-bugs', getMyBugs);

router.put('/:id/status', authorize('Admin', 'Tester', 'Developer'), updateBugStatus);
router.put('/:id/assign', authorize('Admin'), assignBug);
router.delete('/:id', authorize('Admin', 'User', 'Tester'), deleteBug);
router.get('/:id', getBugById);

module.exports = router;
