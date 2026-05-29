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

const addProgress = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;

    const {
      goal_id,
      value_added,
      note,
      log_date,
      mode
    } = req.body;

    if (!goal_id || value_added === undefined || !mode || !log_date) {
      return res.status(400).json({
        message: 'Goal ID, value added, mode and log date are required'
      });
    }

    if (mode !== 'add' && mode !== 'set' && mode !== 'set_target') {
      return res.status(400).json({
        message: 'Mode must be "add", "set", or "set_target"'
      });
    }

    const normalizedLogDate = formatDateOnly(log_date);

    await connection.beginTransaction();

    // Check if goal belongs to logged-in user
    const [goalRows] = await connection.execute(
      'SELECT * FROM goals WHERE id = ? AND user_id = ?',
      [goal_id, userId]
    );

    if (goalRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: 'Goal not found or not authorized'
      });
    }

    const goal = goalRows[0];

    const currentValue = Number(goal.current_value);
    const addedValue = Number(value_added);

    if (Number.isNaN(addedValue)) {
      await connection.rollback();
      return res.status(400).json({
        message: 'Value must be a valid number'
      });
    }

    if (mode === 'set_target') {
      if (addedValue <= 0) {
        await connection.rollback();
        return res.status(400).json({
          message: 'Target value must be a positive number'
        });
      }

      const newStatus = getGoalStatus(currentValue, addedValue);

      // Target changes update the goal itself, not progress history.
      await connection.execute(
        'UPDATE goals SET target_value = ?, status = ? WHERE id = ? AND user_id = ?',
        [addedValue, newStatus, goal_id, userId]
      );

      await connection.commit();

      return res.status(200).json({
        message: 'Goal target updated successfully',
        targetValue: addedValue,
        status: newStatus
      });
    }

    const newValue = mode === 'add' ? currentValue + addedValue : addedValue;
    const newStatus = getGoalStatus(newValue, goal.target_value);

    // Update the goal current value
    await connection.execute(
      'UPDATE goals SET current_value = ?, status = ? WHERE id = ? AND user_id = ?',
      [newValue, newStatus, goal_id, userId]
    );

    // Add progress log
    const [logResult] = await connection.execute(
      `INSERT INTO progress_logs 
       (goal_id, user_id, value_added, new_value, mode, note, log_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [goal_id, userId, addedValue, newValue, mode, note || null, normalizedLogDate]
    );

    await connection.commit();

    res.status(201).json({
      message: 'Progress added successfully',
      logId: logResult.insertId,
      mode,
      newValue,
      status: newStatus,
      log_date: normalizedLogDate
    });
  } catch (error) {
    await connection.rollback();
    console.error('Add progress error:', error);
    res.status(500).json({
      message: 'Server error while adding progress'
    });
  } finally {
    connection.release();
  }
};

const deleteProgressLog = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const logId = req.params.id;

    await connection.beginTransaction();

    // Find the log first
    const [logRows] = await connection.execute(
      'SELECT * FROM progress_logs WHERE id = ? AND user_id = ?',
      [logId, userId]
    );

    if (logRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: 'Progress log not found or not authorized'
      });
    }

    const [goalRows] = await connection.execute(
      'SELECT * FROM goals WHERE id = ? AND user_id = ?',
      [logRows[0].goal_id, userId]
    );

    if (goalRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: 'Goal not found'
      });
    }

    await connection.execute(
      'DELETE FROM progress_logs WHERE id = ? AND user_id = ?',
      [logId, userId]
    );

    const [remainingLogs] = await connection.execute(
      `SELECT * FROM progress_logs
       WHERE goal_id = ? AND user_id = ?
       ORDER BY log_date ASC, created_at ASC, id ASC`,
      [logRows[0].goal_id, userId]
    );

    let newValue = 0;

    for (const remainingLog of remainingLogs) {
      const value = Number(remainingLog.value_added);
      newValue = remainingLog.mode === 'set' ? value : newValue + value;

      await connection.execute(
        'UPDATE progress_logs SET new_value = ? WHERE id = ? AND user_id = ?',
        [newValue, remainingLog.id, userId]
      );
    }

    const newStatus = getGoalStatus(newValue, goalRows[0].target_value);

    await connection.execute(
      'UPDATE goals SET current_value = ?, status = ? WHERE id = ? AND user_id = ?',
      [newValue, newStatus, logRows[0].goal_id, userId]
    );

    await connection.commit();

    res.json({
      message: 'Progress log deleted successfully',
      newValue,
      status: newStatus
    });
  } catch (error) {
    await connection.rollback();
    console.error('Delete progress log error:', error);
    res.status(500).json({
      message: 'Server error while deleting progress log'
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  addProgress,
  deleteProgressLog
};
