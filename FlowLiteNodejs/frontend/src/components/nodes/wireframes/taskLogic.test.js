import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TASKS, addTask, filterTasks, removeLegacyDemoTasks, removeTask, setTaskStatus, toggleTaskCompletion, toggleTaskFlag } from './taskLogic.js';

test('new task boards start without seeded demo tasks', () => {
  assert.deepEqual(DEFAULT_TASKS, []);
});

test('legacy demo tasks are stripped while user-created tasks are retained', () => {
  const tasks = [
    { id: 'reply-email', title: 'Reply to emails' },
    { id: 'custom-1', title: 'A task created by the user' },
  ];
  assert.deepEqual(removeLegacyDemoTasks(tasks), [{ id: 'custom-1', title: 'A task created by the user' }]);
});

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
  const tasks = [{ id: 'a', status: 'todo' }];
  const completed = toggleTaskCompletion(tasks, 'a');
  assert.equal(completed[0].status, 'done');
  assert.equal(toggleTaskCompletion(completed, 'a')[0].status, 'todo');
});

test('status menu can move tasks into and out of in-progress', () => {
  const tasks = [{ id: 'a', status: 'todo' }];
  const started = setTaskStatus(tasks, 'a', 'in-progress');
  assert.equal(started[0].status, 'in-progress');
  assert.equal(setTaskStatus(started, 'a', 'unknown'), started);
});

test('flag control toggles priority without mutating input', () => {
  const tasks = [{ id: 'a', flagged: false }];
  const flagged = toggleTaskFlag(tasks, 'a');
  assert.equal(flagged[0].flagged, true);
  assert.equal(tasks[0].flagged, false);
});

test('adding trims task names and rejects empty entries', () => {
  const added = addTask([], '  Call the team  ', { id: 'new-task', time: '4:00 PM' });
  assert.deepEqual(added[0], { id: 'new-task', title: 'Call the team', time: '4:00 PM', status: 'todo', flagged: false });
  assert.equal(addTask(added, '   '), added);
});

test('delete action removes only the selected task', () => {
  const tasks = [{ id: 'a', title: 'Keep' }, { id: 'b', title: 'Delete' }];
  assert.deepEqual(removeTask(tasks, 'b'), [{ id: 'a', title: 'Keep' }]);
  assert.deepEqual(tasks.map((task) => task.id), ['a', 'b']);
  assert.deepEqual(removeTask(tasks, 'unknown'), tasks);
});
