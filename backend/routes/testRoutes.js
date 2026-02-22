const express = require('express');
const router = express.Router();
const multer = require('multer');
const { runTests, getLatestProject, runRegression, getTesterStats, getFixedProjects } = require('../controllers/testController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `test-${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/zip' || file.mimetype === 'application/x-zip-compressed' || file.originalname.endsWith('.zip')) {
            cb(null, true);
        } else {
            cb(new Error('Only ZIP files are allowed'), false);
        }
    }
});

// Routes accessible only by Tester
router.post('/run-tests', protect, authorize('Tester'), upload.single('projectZip'), runTests);
router.get('/latest-project', protect, authorize('Tester'), getLatestProject);
router.post('/run-regression', protect, authorize('Tester'), runRegression);

// Get tester statistics
router.get('/tester-stats', protect, authorize('Tester'), getTesterStats);

// Get fixed projects
router.get('/fixed-projects', protect, authorize('Tester'), getFixedProjects);

module.exports = router;
