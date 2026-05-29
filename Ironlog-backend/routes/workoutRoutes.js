const express = require('express');
const router = express.Router();
const { createWorkout, getWorkoutHistory, getWorkoutById, deleteWorkout } = require('../controllers/workoutController');
const verifyToken = require('../middleware/authMiddleware');

// All workout routes require authentication
router.post('/', verifyToken, createWorkout);
router.get('/', verifyToken, getWorkoutHistory);
router.get('/:id', verifyToken, getWorkoutById);
router.delete('/:id', verifyToken, deleteWorkout);

module.exports = router;
