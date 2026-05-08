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
  }
];

const TYPE_WEIGHTS = {
  'Result': 2
};


function getWeight(type) {

  return TYPE_WEIGHTS[type] || 0;
}


function compareNotifications(a, b) {
  const weightA = getWeight(a.Type);
  const weightB = getWeight(b.Type);

  if (weightA !== weightB) {
    return weightB - weightA;
  }

  const timeA = new Date(a.Timestamp).getTime();
  const timeB = new Date(b.Timestamp).getTime();
  
  return timeB - timeA;
}

function getTopNotifications(notifications, n = 10) {
  const sorted = [...notifications].sort(compareNotifications);
  return sorted.slice(0, n);
}

class PriorityInbox {
  constructor(capacity = 10) {
    this.capacity = capacity;
    this.notifications = [];
  }

  addNotification(notification) {
    this.notifications.push(notification);
    this.notifications.sort(compareNotifications);
    
    if (this.notifications.length > this.capacity) {
      this.notifications.pop();
    }
  }

  getTop() {
    return this.notifications;
  }
}

