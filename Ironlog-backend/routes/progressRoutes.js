const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const {
  addProgress,
  deleteProgressLog
} = require('../controllers/progressController');

router.post('/', authMiddleware, addProgress);
router.delete('/:id', authMiddleware, deleteProgressLog);

module.exports = router;