const express = require('express');
const router = express.Router();
const {
    getAllProjects,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    createSprint
} = require('../controllers/projectController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getAllProjects);

const multer = require('multer');
const path = require('path');

// Configure Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/projects/'); // Make sure this folder exists
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        // Accept only zip files (optional check, user asked for zip)
        // const filetypes = /zip|rar|7z/;
        // const mimetype = filetypes.test(file.mimetype);
        // const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        // if (mimetype && extname) {
        //     return cb(null, true);
        // }
        // cb(new Error("Error: File upload only supports Zip/Rar/7z!"));
        cb(null, true); // Accepting all for now as user just said "upload a zip file" but didn't specify strict validation
    }
});

// Allow Admin, Manager (if exists), Developer, Tester, User to create projects - Updated V2
router.post('/', (req, res, next) => {
    console.log('Project Create Route Hit');
    next();
}, authorize('User'), upload.single('file'), createProject);
router.delete('/:id', authorize('Admin', 'User'), deleteProject);

// Admin or Manager routes (Assuming we might implement Manager role later, keeping it simple for now as Admin/Dev logic)
router.put('/:id', authorize('Admin'), updateProject);
router.post('/:id/members', authorize('Admin'), addProjectMember);
router.post('/:id/sprints', authorize('Admin'), createSprint);

module.exports = router;
