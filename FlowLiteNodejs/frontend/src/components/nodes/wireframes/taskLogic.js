export const DEFAULT_TASKS = [
  { id: 'reply-email', title: 'Reply to emails', time: '9:00 AM', status: 'todo', flagged: false },
  { id: 'prepare-presentation', title: 'Prepare presentation', time: '11:30 AM', status: 'todo', flagged: false },
  { id: 'team-standup', title: 'Team stand-up', time: '1:00 PM', status: 'todo', flagged: false },
  { id: 'review-report', title: 'Review report', time: '3:30 PM', status: 'todo', flagged: false },
  { id: 'workout', title: 'Workout', time: '7:00 AM', status: 'done', flagged: true },
];

export const TASK_STATUSES = ['todo', 'in-progress', 'done'];

export function filterTasks(tasks, filter = 'all') {
  if (filter === 'all') return tasks;
  const status = filter === 'to-do' ? 'todo' : filter;
  return tasks.filter((task) => task.status === status);
}

export function setTaskStatus(tasks, taskId, status) {
  if (!TASK_STATUSES.includes(status)) return tasks;
  return tasks.map((task) => task.id === taskId ? { ...task, status } : task);
}

export function toggleTaskCompletion(tasks, taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return tasks;
  return setTaskStatus(tasks, taskId, task.status === 'done' ? 'todo' : 'done');
}

export function toggleTaskFlag(tasks, taskId) {
  return tasks.map((task) => task.id === taskId ? { ...task, flagged: !task.flagged } : task);
}

export function addTask(tasks, title, options = {}) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return tasks;
  const id = options.id || `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const time = options.time || new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return [...tasks, { id, title: cleanTitle, time, status: 'todo', flagged: false }];
}
