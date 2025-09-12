const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const submissionController = require('../controllers/submissionController');
const { requireAuth, requireRole } = require('../utils/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads', 'images')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// patient creates submission (logged-in)
router.post('/', requireAuth, upload.array('photos', 8), submissionController.createSubmission);

// admin list all
router.get('/', requireAuth, requireRole('admin'), submissionController.listSubmissions);

// patient list their own
router.get('/mine', requireAuth, submissionController.listMine);

// get one (admin or owner)
router.get('/:id', requireAuth, submissionController.getSubmission);

// save annotations (admin)
router.put('/:id/annotations', requireAuth, requireRole('admin'), submissionController.saveAnnotations);

module.exports = router;
