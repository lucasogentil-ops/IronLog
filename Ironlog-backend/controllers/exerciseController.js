const pool = require('../config/db');

const getExercises = async (req, res)=> 
    {
    try 
    {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const[exercises] = await pool.execute('SELECT * FROM exercises WHERE user_id= ? ORDER BY create_at DESC', [userId]);

        res.json(exercises);
    } catch (error) {
        console.error(' Get exercise error:', error);
        res.status(500).json({ message: 'Server error while fetching exercises' });
    }
};

const createExercise = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, description, muscle_group} = req.body || {};

        if(!name || !description || !muscle_group)
        {
            return res.status(400).json({message: 'Please provide name, description and muscle group for the exercise'});
        }

        const [existingExercise] = await pool.query('SELECT * FROM exercises WHERE user_id = ? AND name = ?', [userId, name]);

        if(existingExercise.length > 0)
        {
            return res.status(400).json({message: "An exercise with this name already exists"});
        }

        const [result] = await pool.execute('INSERT INTO exercises (user_id, name, description, muscle_group) VALUES (?, ?, ?, ?)', [userId, name, description, muscle_group]);

        res.status(201).json({message: 'Exercise created successfully', exerciseId: result.insertId});

    } catch (error) 
    {
        console.error('Create exercise error:', error);
        res.status(500).json({ message: 'Server error while creating exercise' });
    }
};

const updateExercise = async (req, res) => {
    try 
    {
        const userId = req.user.id;
        const exerciseId = req.params.id;
        const {name, description, muscle_group} = req.body || {};

        if(!name || !description || !muscle_group)
        {
            return res.status(400).json({message: 'Please provide name, description and muscle group for the exercise'});
        }

        const [result] = await pool.execute('UPDATE exercises SET name = ?, description = ?, muscle_group = ? WHERE id = ? AND user_id = ?', [name, description, muscle_group, exerciseId, userId]);

        if(result.affectedRows === 0) {
            return res.status(404).json({message: 'Exercise not found or you do not have permission to update it'});
        }

        res.json({message: 'Exercise Updated successfully'});

    } catch (error)
    {
        console.error('Update exercise error:', error);
        res.status(500).json({ message: 'Server error while updating exercise' });
    }
};

       const deleteExercise = async (req, res) => {
        try
        {
            const userId = req.user.id;
            const exerciseId = req.params.id;

            const [result]= await pool.execute('DELETE FROM exercises WHERE id = ? AND user_id = ?', [exerciseId, userId]);

            if(result.affectedRows ===0)
            {
                return res.status(404).json ({message: 'Exercise not found or you do not have permission to delete it'});
            }

            res.json({message: 'Exercise deleted successfully'});
        }

        catch(error){
            console.error('Delete exercise error:', error);
            res.status(500).json({ message: "Server error while deleting exercise"});
        }
    };

    module.exports = {
        getExercises,
        createExercise,
        updateExercise,
        deleteExercise
    };



    

