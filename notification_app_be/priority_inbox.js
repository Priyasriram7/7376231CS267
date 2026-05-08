const mockNotifications = [
  {
    "ID": "0005513a-142b-4bbc-8678-eefec65e1ede",
    "Type": "Result",
    "Message": "mid-sem",
    "Timestamp": "2026-04-22 17:50:54"
  },
  {
    "ID": "ea836726-c25e-4f21-a72f-544a6af8a37f",
    "Type": "Result",
    "Message": "project-review",
    "Timestamp": "2026-04-22 17:50:42"
  },
  {
    "ID": "003cb427-8fc6-47f7-bb00-be228f6b0d2c",
    "Type": "Result",
    "Message": "external",
    "Timestamp": "2026-04-22 17:50:30"
  },
  {
    "ID": "e5c4ff20-31bf-4d40-8f02-72fda59e8918",
    "Type": "Result",
    "Message": "project-review",
    "Timestamp": "2026-04-22 17:50:18"
  },
  {
    "ID": "1cfce5ee-ad37-4894-8946-d707627176a5",
    "Type": "Event",
    "Message": "tech-fest",
    "Timestamp": "2026-04-22 17:50:06"
  },
  {
    "ID": "cf2885a6-45ac-4ba0-b548-6e9e9d4c52c8",
    "Type": "Result",
    "Message": "project-review",
    "Timestamp": "2026-04-22 17:49:54"
  },
  {
    "ID": "8a7412bd-6065-4d09-8501-a37f11cc848b",
    "Type": "Placement",
    "Message": "Advanced Micro Devices Inc. hiring",
    "Timestamp": "2026-04-22 17:49:42"
  }
];

const TYPE_WEIGHTS = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

/**
 * Returns the weight of a notification type.
 */
function getWeight(type) {
  // If type is not defined in weights, give it lowest priority
  return TYPE_WEIGHTS[type] || 0;
}

/**
 * Compares two notifications for Priority Inbox.
 * Returns negative if a > b (a should come first)
 * Returns positive if a < b
 * Returns 0 if equal
 */
function compareNotifications(a, b) {
  const weightA = getWeight(a.Type);
  const weightB = getWeight(b.Type);

  // 1. Sort by weight descending
  if (weightA !== weightB) {
    return weightB - weightA;
  }

  // 2. Sort by recency descending (newer timestamps come first)
  const timeA = new Date(a.Timestamp).getTime();
  const timeB = new Date(b.Timestamp).getTime();
  
  return timeB - timeA;
}

/**
 * Gets the top n priority notifications from a list.
 * For a simple static list, we can sort and slice.
 * For a streaming list, a Min-Heap of size N is more efficient.
 * Here we provide the sorting approach for a batch of notifications.
 */
function getTopNotifications(notifications, n = 10) {
  // Create a copy to avoid mutating the original array
  const sorted = [...notifications].sort(compareNotifications);
  return sorted.slice(0, n);
}

// Helper to simulate receiving new notifications dynamically maintaining Top N
class PriorityInbox {
  constructor(capacity = 10) {
    this.capacity = capacity;
    this.notifications = [];
  }

  // Efficiently maintain the top N
  // In a real application, using a Min-Heap would yield O(log N) insertion,
  // but for small N (like 10), maintaining a sorted array is O(N) and perfectly fine.
  addNotification(notification) {
    // Binary search could be used to find insertion point, but simple push & sort works for small arrays
    this.notifications.push(notification);
    this.notifications.sort(compareNotifications);
    
    // Keep only the top 'capacity' items
    if (this.notifications.length > this.capacity) {
      this.notifications.pop();
    }
  }

  getTop() {
    return this.notifications;
  }
}

// ---------------------------------------------------------
// Example Execution
// ---------------------------------------------------------

console.log("--- Initial Unsorted Notifications ---");
mockNotifications.forEach(n => console.log(`[${n.Type}] ${n.Message} (${n.Timestamp})`));

console.log("\n--- Top 5 Priority Notifications ---");
const top5 = getTopNotifications(mockNotifications, 5);
top5.forEach((n, idx) => {
  console.log(`${idx + 1}. [${n.Type}] ${n.Message} (${n.Timestamp})`);
});

// Demonstrating dynamic insertion efficiently
console.log("\n--- Priority Inbox (Dynamic Insertion Top 3) ---");
const inbox = new PriorityInbox(3);
mockNotifications.forEach(n => inbox.addNotification(n));
inbox.getTop().forEach((n, idx) => {
  console.log(`${idx + 1}. [${n.Type}] ${n.Message} (${n.Timestamp})`);
});
