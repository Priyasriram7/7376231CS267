# Notification System Architecture Design

## 1. Overview
The notification system is designed to provide real-time and scheduled notifications to users across various platforms (Web, Mobile). It consists of a frontend application for users to view and manage notifications and a backend service to handle notification routing, templating, and delivery.

## 2. Components

### Frontend (notification_app_fe)
- **UI Components**: Notification Bell, Notification Center (Drop-down or dedicated page), Settings Panel (to manage preferences).
- **State Management**: Manage read/unread status, incoming real-time notifications.
- **WebSocket/SSE Client**: To receive push notifications in real-time.

### Backend (notification_app_be)
- **API Gateway**: Entry point for triggering and fetching notifications.
- **Notification Service**: Core logic for evaluating rules, fetching user preferences, and preparing the notification payload.
- **Delivery Queues**: Message queues (e.g., RabbitMQ, Kafka) to handle high throughput and decouple processing.
- **Workers**: Consumers that pick up jobs from the queue and send them via respective channels (Email, SMS, Push).
- **Database**: Store notification history, user preferences, and templates.

## 3. Data Models

### Notification
- `id`: UUID
- `userId`: String
- `type`: String (e.g., "ALERT", "PROMO", "MESSAGE")
- `channel`: String (e.g., "IN_APP", "EMAIL", "SMS")
- `title`: String
- `body`: String
- `isRead`: Boolean
- `createdAt`: Timestamp

### UserPreference
- `userId`: String
- `emailEnabled`: Boolean
- `pushEnabled`: Boolean
- `smsEnabled`: Boolean

## 4. Workflows

### Sending a Notification
1. An event occurs in an upstream service (e.g., "Order Shipped").
2. The service calls the Notification API.
3. The Notification Service checks user preferences.
4. If enabled, the service formats the message and pushes it to the respective Delivery Queue.
5. A Worker picks it up and dispatches it via a third-party provider (e.g., SendGrid, Twilio, Firebase).
6. A record is saved in the Database.

### Retrieving Notifications
1. User logs into the frontend.
2. Frontend makes a GET request to `/api/notifications`.
3. Backend retrieves the user's latest notifications from the Database.
4. Frontend establishes a WebSocket connection to receive live updates.

## 5. Scalability & Reliability
- **Retry Mechanism**: Failed deliveries (e.g., email provider down) are retried with exponential backoff.
- **Rate Limiting**: Prevent spamming users by implementing rate limits per user/channel.
- **Horizontal Scaling**: The Workers can be scaled independently based on the queue depth.

## Stage 1: Priority Inbox

### Approach
The Priority Inbox displays the top `n` most important unread notifications. Priority is determined by a combination of two factors:
1. **Weight**: Notifications are weighted by their type. In descending order of importance: `Placement (Weight: 3)` > `Result (Weight: 2)` > `Event (Weight: 1)`.
2. **Recency**: When weights are identical, the more recent notification (newer timestamp) takes precedence.

### Maintaining Top N Efficiently
As new notifications continuously arrive, re-sorting the entire list of unread notifications for every new arrival would be inefficient (O(N log N) time complexity).

To maintain the top `n` notifications optimally:
1. **Min-Heap (Priority Queue)**: We can use a Min-Heap of a fixed size `n`. 
2. When a new notification arrives, we compare it with the root of the Min-Heap (the least important notification currently in the top `n`).
3. If the new notification has a higher priority than the root, we pop the root and insert the new notification.
4. This keeps the insertion of incoming notifications to a time complexity of `O(log n)`. Since `n` is small (e.g., 10, 15, 20), this operation is essentially `O(1)`, making it highly scalable for real-time high-throughput systems.

*For simple implementation in code with small datasets, a bounded array that pushes, sorts, and pops the excess element is used which works well for `n=10`.*
