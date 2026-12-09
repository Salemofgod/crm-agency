const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getScreenshots, createScreenshot, deleteScreenshot } = require('../controllers/screenshotController');

router.use(protect);

router.get('/:saleId', getScreenshots);
router.post('/:saleId', createScreenshot);
router.delete('/:id', deleteScreenshot);

module.exports = router;