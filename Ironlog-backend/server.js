const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db.js');

const authRoutes = require('./routes/authRoutes.js');
const exerciseRoutes = require('./routes/exerciseRoutes.js');
const workoutRoutes = require('./routes/workoutRoutes.js');
const goalRoutes = require('./routes/goalRoutes.js');
const progressRoutes = require('./routes/progressRoutes.js');
const dashboardRoutes = require('./routes/dashboardRoutes.js');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
    res.json({ message: 'IronLog API is running' });
});

app.get('/api/test', (req, res) => {
    res.json({ message: 'IronLog API test route is running' });
});

app.get('/api/health/db', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', database: process.env.DB_NAME });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Database connection failed',
            code: error.code,
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT || 3306)
        });
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/dashboard', dashboardRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log('Server is running on port', PORT);
});
