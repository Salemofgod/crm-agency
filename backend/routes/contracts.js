const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getAllContracts, createContract, deleteContract } = require('../controllers/contractController');

router.use(protect);

router.get('/',        getAllContracts);
router.post('/',       createContract);
router.delete('/:id',  deleteContract);

module.exports = router;