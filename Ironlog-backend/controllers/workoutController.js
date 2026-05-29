const db = require('../config/db');

// POST /api/workouts
// Create a new workout with sets
const createWorkout = async (req, res) => {
    const user_id = req.user.id;
    const { name, notes, date, sets } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Workout name is required' });
    }

    if (!sets || !Array.isArray(sets) || sets.length === 0) {
        return res.status(400).json({ message: 'At least one set is required' });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Insert the workout
        const workoutDate = date || new Date().toISOString().split('T')[0];
        const [workoutResult] = await connection.execute(
            'INSERT INTO workouts (user_id, name, notes, date) VALUES (?, ?, ?, ?)',
            [user_id, name, notes || null, workoutDate]
        );

        const workout_id = workoutResult.insertId;

        // Insert each set
        for (const set of sets) {
            const { exercise_id, set_number, reps, weight, notes: setNotes } = set;

            if (!exercise_id || !set_number) {
                await connection.rollback();
                return res.status(400).json({ message: 'Each set must have exercise_id and set_number' });
            }

            await connection.execute(
                'INSERT INTO workout_sets (workout_id, exercise_id, set_number, reps, weight, notes) VALUES (?, ?, ?, ?, ?, ?)',
                [workout_id, exercise_id, set_number, reps || null, weight || null, setNotes || null]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: 'Workout created successfully',
            workout_id
        });

    } catch (error) {
        await connection.rollback();
        console.error('Create workout error:', error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
};

// GET /api/workouts
// Get workout history for logged-in user
const getWorkoutHistory = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [workouts] = await db.execute(
            `SELECT 
                w.id,
                w.name,
                w.notes,
                w.date,
                w.created_at,
                COUNT(ws.id) AS total_sets
            FROM workouts w
            LEFT JOIN workout_sets ws ON ws.workout_id = w.id
            WHERE w.user_id = ?
            GROUP BY w.id
            ORDER BY w.date DESC, w.created_at DESC`,
            [user_id]
        );

        res.json(workouts);

    } catch (error) {
        console.error('Get workout history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/workouts/:id
// Get full details of a single workout (with all sets)
const getWorkoutById = async (req, res) => {
    const user_id = req.user.id;
    const { id } = req.params;

    try {
        // Fetch the workout (ensure it belongs to this user)
        const [workouts] = await db.execute(
            'SELECT * FROM workouts WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (workouts.length === 0) {
            return res.status(404).json({ message: 'Workout not found' });
        }

        const workout = workouts[0];

        // Fetch all sets with exercise names
        const [sets] = await db.execute(
            `SELECT 
                ws.id,
                ws.set_number,
                ws.reps,
                ws.weight,
                ws.notes,
                e.id AS exercise_id,
                e.name AS exercise_name,
                e.muscle_group
            FROM workout_sets ws
            JOIN exercises e ON e.id = ws.exercise_id
            WHERE ws.workout_id = ?
            ORDER BY ws.exercise_id, ws.set_number`,
            [id]
        );

        res.json({ ...workout, sets });

    } catch (error) {
        console.error('Get workout by ID error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// DELETE /api/workouts/:id
// Delete a workout (and its sets via CASCADE)
const deleteWorkout = async (req, res) => {
    const user_id = req.user.id;
    const { id } = req.params;

    try {
        const [result] = await db.execute(
            'DELETE FROM workouts WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Workout not found' });
        }

        res.json({ message: 'Workout deleted successfully' });

    } catch (error) {
        console.error('Delete workout error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createWorkout,
    getWorkoutHistory,
    getWorkoutById,
    deleteWorkout
};
