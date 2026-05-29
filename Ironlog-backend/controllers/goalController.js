const pool = require('../config/db');

const formatDateOnly = (value) => {
  if (!value) {
    return value;
  }

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const serializeGoal = (goal) => ({
  ...goal,
  start_date: formatDateOnly(goal.start_date),
  target_date: formatDateOnly(goal.target_date)
});

const serializeProgressLog = (log) => ({
  ...log,
  log_date: formatDateOnly(log.log_date)
});

const getGoalStatus = (currentValue, targetValue) => {
  if (targetValue === null || targetValue === undefined) return 'active';
  const numTarget = Number(targetValue);
  if (Number.isNaN(numTarget) || numTarget === 0) return 'active';
  return Number(currentValue) >= numTarget ? 'completed' : 'active';
};

const createGoal = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      category,
      target_value,
      unit,
      start_date,
      target_date
    } = req.body;

    if (!title || !category || !target_value) {
      return res.status(400).json({
        message: 'Title, category and target value are required'
      });
    }

    const normalizedStartDate = formatDateOnly(start_date);
    const normalizedTargetDate = formatDateOnly(target_date);

    // Goals need a numeric target so progress percentages can be calculated.
    const parsedTargetValue = Number(target_value);
    if (Number.isNaN(parsedTargetValue) || parsedTargetValue <= 0) {
      return res.status(400).json({
        message: 'Target value must be a positive number'
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO goals 
       (user_id, title, category, target_value, current_value, unit, start_date, target_date, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        title,
        category,
        parsedTargetValue,
        0,
        unit,
        normalizedStartDate,
        normalizedTargetDate,
        'active'
      ]
    );

    res.status(201).json({
      message: 'Goal created successfully',
      goalId: result.insertId
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      message: error.sqlMessage || 'Server error while creating goal'
    });
  }
};

const getGoals = async (req, res) => {
  try {
    const userId = req.user.id;

    const [goals] = await pool.execute(
      `SELECT *,
        CASE WHEN target_value IS NULL OR target_value = 0 THEN NULL
             ELSE ROUND((current_value / target_value) * 100, 2)
        END AS progress_percent
       FROM goals
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json(goals.map(serializeGoal));
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ message: 'Server error while fetching goals' });
  }
};

const getGoalById = async (req, res) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.id;

    const [goalRows] = await pool.execute(
      'SELECT * FROM goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (goalRows.length === 0) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const [logs] = await pool.execute(
      `SELECT * FROM progress_logs
       WHERE goal_id = ?
       ORDER BY log_date DESC`,
      [goalId]
    );

    res.json({
      goal: serializeGoal(goalRows[0]),
      logs: logs.map(serializeProgressLog)
    });
  } catch (error) {
    console.error('Get goal details error:', error);
    res.status(500).json({ message: 'Server error while fetching goal' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.id;

    const {
      title,
      category,
      target_value,
      unit,
      start_date,
      target_date,
      status
    } = req.body;

    if (!title || !category || !target_value) {
      return res.status(400).json({
        message: 'Title, category and target value are required'
      });
    }

    const normalizedStartDate = formatDateOnly(start_date);
    const normalizedTargetDate = formatDateOnly(target_date);

    // Keep this numeric for the same reason as createGoal: progress math depends on it.
    const parsedTargetValue = Number(target_value);
    if (Number.isNaN(parsedTargetValue) || parsedTargetValue <= 0) {
      return res.status(400).json({
        message: 'Target value must be a positive number'
      });
    }

    const [goalRowsForUpdate] = await pool.execute(
      'SELECT current_value FROM goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (goalRowsForUpdate.length === 0) {
      return res.status(404).json({
        message: 'Goal not found or not authorized'
      });
    }

    const nextStatus = status || getGoalStatus(goalRowsForUpdate[0].current_value, parsedTargetValue);

    const [result] = await pool.execute(
      `UPDATE goals
       SET title = ?,
           category = ?,
           target_value = ?,
           unit = ?,
           start_date = ?,
           target_date = ?,
           status = COALESCE(?, status)
       WHERE id = ? AND user_id = ?`,
      [
        title,
        category,
        parsedTargetValue,
        unit || null,
        normalizedStartDate || null,
        normalizedTargetDate || null,
        nextStatus,
        goalId,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Goal not found or not authorized'
      });
    }

    res.json({ message: 'Goal updated successfully' });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      message: error.sqlMessage || 'Server error while updating goal'
    });
  }
};

const deleteGoal = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const goalId = req.params.id;

    await connection.beginTransaction();

    await connection.execute(
      'DELETE FROM progress_logs WHERE goal_id = ? AND user_id = ?',
      [goalId, userId]
    );

    const [result] = await connection.execute(
      'DELETE FROM goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: 'Goal not found or not authorized'
      });
    }

    await connection.commit();

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Delete goal error:', error);
    res.status(500).json({ message: 'Server error while deleting goal' });
  } finally {
    connection.release();
  }
};

module.exports = {
  createGoal,
  getGoals,
  getGoalById,
  updateGoal,
  deleteGoal
};
