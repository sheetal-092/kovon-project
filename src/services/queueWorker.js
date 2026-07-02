const notificationService = require('./notificationService');

const queue = [];
let isProcessing = false;

function enqueueNotification(task) {
  queue.push(task);
  setImmediate(processQueue);
}

async function processQueue() {
  if (isProcessing) {
    return;
  }

  isProcessing = true;

  while (queue.length > 0) {
    const task = queue.shift();

    try {
      await processNotificationTask(task);
    } catch (error) {
      console.error('Queue processing failure:', error);

      try {
        await notificationService.markNotificationFailed(task.notification_id);
      } catch (updateError) {
        console.error('Notification update failure:', updateError);
      }
    }
  }

  isProcessing = false;
}

function processNotificationTask(task) {
  const delayMs = Math.floor(Math.random() * 501) + 500;

  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      const failed = Math.random() < 0.1;

      try {
        if (failed) {
          await notificationService.markNotificationFailed(task.notification_id);
          resolve();
          return;
        }

        await notificationService.markNotificationCompleted(task.notification_id);
        resolve();
      } catch (error) {
        reject(error);
      }
    }, delayMs);
  });
}

module.exports = {
  enqueueNotification,
  processQueue
};
