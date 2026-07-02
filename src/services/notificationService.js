const database = require('../db/database');

const DEFAULT_CHANNEL = 'email';
const STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed'
};

async function createNotification({ event_id, recipient, channel = DEFAULT_CHANNEL }) {
  const result = await database.run(
    `INSERT INTO notifications (event_id, recipient, channel, status)
     VALUES (?, ?, ?, ?)`,
    [event_id, recipient, channel, STATUS.PENDING]
  );

  return {
    notification_id: result.id,
    event_id,
    recipient,
    channel,
    status: STATUS.PENDING,
    retry_count: 0
  };
}

async function markNotificationCompleted(notification_id) {
  await database.run(
    `UPDATE notifications
     SET status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [STATUS.COMPLETED, notification_id]
  );
}

async function markNotificationFailed(notification_id) {
  await database.run(
    `UPDATE notifications
     SET status = ?, retry_count = retry_count + 1, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [STATUS.FAILED, notification_id]
  );
}

module.exports = {
  DEFAULT_CHANNEL,
  STATUS,
  createNotification,
  markNotificationCompleted,
  markNotificationFailed
};
