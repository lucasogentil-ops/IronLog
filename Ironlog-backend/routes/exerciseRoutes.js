const express = require('express');
const router = express.Router();
const middleware = require('../middleware/authMiddleware');

const {
    getExercises,
    createExercise,
    updateExercise,
    deleteExercise
} = require('../controllers/exerciseController');

router.get('/', middleware, getExercises);
router.post('/', middleware, createExercise);
router.put('/:id', middleware, updateExercise);
router.delete('/:id', middleware, deleteExercise);

module.exports = router;