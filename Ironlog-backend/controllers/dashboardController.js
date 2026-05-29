const pool = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const [goalSummary] = await pool.execute(
      `SELECT 
        COUNT(*) AS total_goals,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_goals,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_goals
       FROM goals
       WHERE user_id = ?`,
      [userId]
    );

    const [topGoals] = await pool.execute(
      `SELECT 
        id,
        title,
        category,
        current_value,
        target_value,
        target_label,
        unit,
        CASE WHEN target_value IS NULL OR target_value = 0 THEN NULL
             ELSE ROUND((current_value / target_value) * 100, 2)
        END AS progress_percent
       FROM goals
       WHERE user_id = ?
       ORDER BY progress_percent DESC
       LIMIT 5`,
      [userId]
    );

    const [recentLogs] = await pool.execute(
      `SELECT 
        pl.id,
        pl.goal_id,
        g.title AS goal_title,
        g.category,
        pl.value_added,
        pl.new_value,
        pl.mode,
        pl.note,
        pl.log_date
       FROM progress_logs pl
       INNER JOIN goals g ON pl.goal_id = g.id
       WHERE pl.user_id = ?
       ORDER BY pl.log_date DESC, pl.created_at DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      summary: goalSummary[0],
      topGoals,
      recentLogs
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      message: 'Server error while loading dashboard'
    });
  }
};

module.exports = {
  getDashboard
};