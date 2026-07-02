const database = require('../db/database');
const notificationService = require('./notificationService');
const queueWorker = require('./queueWorker');

async function createEvent({ event_type, recipient, data }) {
  const payload = JSON.stringify({
    event_type,
    recipient,
    data: data || {}
  });

  const eventResult = await database.run(
    `INSERT INTO events (event_type, payload)
     VALUES (?, ?)`,
    [event_type, payload]
  );

  const event_id = eventResult.id;
  const notification = await notificationService.createNotification({
    event_id,
    recipient,
    channel: notificationService.DEFAULT_CHANNEL
  });

  const notificationTask = {
    event_id,
    notification_id: notification.notification_id,
    recipient,
    channel: notification.channel,
    data: data || {}
  };

  queueWorker.enqueueNotification(notificationTask);

  return {
    tracking_id: event_id,
    notification_id: notification.notification_id,
    status: notification.status
  };
}

module.exports = {
  createEvent
};
