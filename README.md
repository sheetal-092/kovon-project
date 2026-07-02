# Event-Driven Notification Dispatcher

Lightweight asynchronous notification system built with Express.js, Node.js, and SQLite. The API accepts a business event, stores it, creates a pending notification, pushes the notification into an in-memory queue, and returns `202 Accepted` immediately while a background worker completes the notification later.

## Tech Stack

- Node.js
- Express.js
- SQLite
- `sqlite3`
- Native JavaScript array-based in-memory queue

## Project Structure

```text
src/
  app.js
  server.js
  controllers/eventController.js
  db/database.js
  db/schema.sql
  routes/eventRoutes.js
  services/eventService.js
  services/notificationService.js
  services/queueWorker.js
architecture-diagram.png
package.json
README.md
.env.example
```

## Installation

```bash
npm install
```

## Environment Setup

Create a `.env` file from `.env.example` if you want to override defaults:

```bash
cp .env.example .env
```

Default values:

```env
PORT=3000
SQLITE_DB_PATH=./data/notifications.sqlite
```

## SQLite Database Setup

No manual database command is required. On startup, the application creates the SQLite database file and runs `src/db/schema.sql` automatically.

The database contains:

- `events`
- `notifications`

## Run the Application

```bash
npm start
```

For development with Node watch mode:

```bash
npm run dev
```

## API Endpoint

### `POST /api/v1/events`

Accepts a business event and schedules an asynchronous notification.

Sample request:

```bash
curl -X POST http://localhost:3000/api/v1/events \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "order_placed",
    "recipient": "user@example.com",
    "data": {
      "order_id": 101
    }
  }'
```

Request body:

```json
{
  "event_type": "order_placed",
  "recipient": "user@example.com",
  "data": {
    "order_id": 101
  }
}
```

Immediate response:

```json
{
  "message": "Event accepted for processing",
  "tracking_id": 1,
  "notification_id": 1,
  "status": "pending"
}
```

Status code:

```text
202 Accepted
```

Bad request response:

```json
{
  "error": "event_type and recipient are required"
}
```

Invalid JSON response:

```json
{
  "error": "Invalid JSON payload"
}
```

Server error response:

```json
{
  "error": "Internal server error"
}
```

## How the Asynchronous Queue Works

1. `POST /api/v1/events` validates `event_type` and `recipient`.
2. The event is inserted into the `events` table.
3. A notification is inserted into the `notifications` table with `status = pending` and `channel = email`.
4. The notification task is pushed into an in-memory array queue.
5. The API immediately returns `202 Accepted` with `tracking_id` and `notification_id`.
6. The worker processes queued tasks in the background.
7. Sending is simulated with `setTimeout` using a random delay between 500ms and 1000ms.
8. A 10% failure rate is simulated.
9. The notification is updated to `completed` or `failed`; failed notifications increment `retry_count`.

## Architecture Diagram

See `architecture-diagram.png`.

## Assumptions and Limitations

- The queue is in-memory, so queued tasks are not preserved if the process exits before processing completes.
- The worker simulates notification sending instead of integrating with a real email provider.
- Failed notifications are marked as `failed` and `retry_count` is incremented once; automatic retry scheduling is not implemented because it was not required.
- SQLite is initialized automatically when the application starts.
- `tracking_id` is the inserted event ID.
