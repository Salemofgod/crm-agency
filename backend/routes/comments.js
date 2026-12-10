const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getComments, createComment } = require('../controllers/commentController');

router.use(protect);
router.get('/task/:taskId', getComments);
router.post('/task/:taskId', createComment);

module.exports = router;