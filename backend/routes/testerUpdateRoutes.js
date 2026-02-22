const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { createTesterUpdate, getTesterUpdatesForUser, getAvailableUsers, deleteTesterUpdate } = require('../controllers/testerUpdateController');

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `update-${Date.now()}-${file.originalname}`);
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

// Route for testers to fetch valid destination users
router.get('/users', protect, authorize('Tester'), getAvailableUsers);

// Route for testers to create an update (note or project zip)
router.post('/', protect, authorize('Tester'), upload.single('projectZip'), createTesterUpdate);

// Route for standard users to fetch their updates
router.get('/', protect, authorize('User'), getTesterUpdatesForUser);

// Route for standard users to delete their updates
router.delete('/:id', protect, authorize('User'), deleteTesterUpdate);

module.exports = router;
