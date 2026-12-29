const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getTaskScreenshots,
  createScreenshot,
  deleteScreenshot
} = require('../controllers/screenshotController');

router.use(protect);

router.get('/task/:taskId', getTaskScreenshots);
router.post('/task/:taskId', createScreenshot);
router.delete('/:id', deleteScreenshot);

module.exports = router;