import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TASKS, addTask, filterTasks, setTaskStatus, toggleTaskCompletion, toggleTaskFlag } from './taskLogic.js';

test('filters tasks by the four board tabs', () => {
  const tasks = [
    { id: 'a', status: 'todo' },
    { id: 'b', status: 'in-progress' },
    { id: 'c', status: 'done' },
  ];
  assert.equal(filterTasks(tasks, 'all').length, 3);
  assert.deepEqual(filterTasks(tasks, 'to-do').map((task) => task.id), ['a']);
  assert.deepEqual(filterTasks(tasks, 'in-progress').map((task) => task.id), ['b']);
  assert.deepEqual(filterTasks(tasks, 'done').map((task) => task.id), ['c']);
});

test('checkbox toggles a task between done and to-do', () => {
  const completed = toggleTaskCompletion(DEFAULT_TASKS, 'reply-email');
  assert.equal(completed[0].status, 'done');
  const reopened = toggleTaskCompletion(completed, 'reply-email');
  assert.equal(reopened[0].status, 'todo');
});

test('status menu can move tasks into and out of in-progress', () => {
  const started = setTaskStatus(DEFAULT_TASKS, 'review-report', 'in-progress');
  assert.equal(started[3].status, 'in-progress');
  assert.equal(setTaskStatus(started, 'review-report', 'unknown'), started);
});

test('flag control toggles priority without mutating input', () => {
  const before = DEFAULT_TASKS[0].flagged;
  const flagged = toggleTaskFlag(DEFAULT_TASKS, 'reply-email');
  assert.equal(flagged[0].flagged, !before);
  assert.equal(DEFAULT_TASKS[0].flagged, before);
});

test('adding trims task names and rejects empty entries', () => {
  const added = addTask([], '  Call the team  ', { id: 'new-task', time: '4:00 PM' });
  assert.deepEqual(added[0], { id: 'new-task', title: 'Call the team', time: '4:00 PM', status: 'todo', flagged: false });
  assert.equal(addTask(added, '   '), added);
});
