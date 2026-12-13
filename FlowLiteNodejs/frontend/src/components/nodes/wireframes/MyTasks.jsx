import { useEffect, useState } from 'react';
import { Handle, NodeResizeControl, Position, useReactFlow } from '@xyflow/react';
import { addTask, DEFAULT_TASKS, filterTasks, removeLegacyDemoTasks, removeTask, setTaskStatus, toggleTaskCompletion, toggleTaskFlag } from './taskLogic';
import './MyTasks.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'to-do', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

const stopFlow = (event) => event.stopPropagation();
const formatToday = () => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());

const MyTasks = ({ id, data = {}, selected }) => {
  const { updateNodeData } = useReactFlow();
  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusMenuId, setStatusMenuId] = useState(null);
  const preview = Boolean(data.preview);
  const storedTasks = Array.isArray(data.tasks) ? data.tasks : DEFAULT_TASKS;
  const tasks = removeLegacyDemoTasks(storedTasks);
  const today = formatToday();

  useEffect(() => {
    if (!preview && id && Array.isArray(data.tasks) && tasks.length !== data.tasks.length) {
      updateNodeData(id, { tasks });
    }
  }, [data.tasks, id, preview, tasks, updateNodeData]);

  if (preview) {
    return (
      <div className='mytasks-preview' aria-label='My Tasks node preview'>
        <div className='mytasks-preview-top'><span>☰</span><span>•••</span></div>
        <strong>My Tasks</strong>
        <div className='mytasks-preview-date'>{today}</div>
        <div className='mytasks-preview-tabs'><b>All</b><span>To Do</span><span>Done</span></div>
        <div className='mytasks-preview-empty'>No tasks yet</div>
      </div>
    );
  }

  const visibleTasks = filterTasks(tasks, filter);
  const doneCount = tasks.filter((task) => task.status === 'done').length;
  const saveTasks = (nextTasks) => updateNodeData(id, { tasks: nextTasks });

  const submitTask = (event) => {
    event.preventDefault();
    const nextTasks = addTask(tasks, draft);
    if (nextTasks !== tasks) {
      saveTasks(nextTasks);
      setDraft('');
      setFilter('all');
    }
  };

  const clearCompleted = () => {
    saveTasks(tasks.filter((task) => task.status !== 'done'));
    setMenuOpen(false);
  };

  const deleteTask = (taskId) => {
    saveTasks(removeTask(tasks, taskId));
    setStatusMenuId(null);
  };

  return (
    <section className={`mytasks-node ${selected ? 'is-selected' : ''}`} aria-label='My Tasks board'>
      <Handle type='target' position={Position.Left} className='mytasks-handle' />
      <Handle type='source' position={Position.Right} className='mytasks-handle' />
      <NodeResizeControl
        position='bottom-right'
        minWidth={300}
        minHeight={320}
        isVisible={selected}
        className='mytasks-resize-control'
      />
      <header className='mytasks-header'>
        <div className='mytasks-toolbar'>
          <button type='button' className='mytasks-icon-button nodrag nopan' aria-label='Task board summary' aria-expanded={summaryOpen} onPointerDown={stopFlow} onClick={() => setSummaryOpen((open) => !open)}>
            <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 6h16M4 12h16M4 18h16' /></svg>
          </button>
          <div className='mytasks-menu-wrap'>
            <button type='button' className='mytasks-icon-button nodrag nopan' aria-label='Task board options' aria-expanded={menuOpen} onPointerDown={stopFlow} onClick={() => setMenuOpen((open) => !open)}>
              <span className='mytasks-dots' aria-hidden='true'>•••</span>
            </button>
            {menuOpen && (
              <div className='mytasks-popover nodrag nopan' onPointerDown={stopFlow}>
                <button type='button' onClick={clearCompleted} disabled={doneCount === 0}>Clear completed tasks</button>
                <span>{tasks.length} tasks · {doneCount} done</span>
              </div>
            )}
          </div>
        </div>
        <h2>My Tasks</h2>
        <p className='mytasks-date'>{today}</p>
        {summaryOpen && (
          <div className='mytasks-summary' role='status'>
            <strong>{doneCount} of {tasks.length} completed</strong>
            <span>{tasks.length - doneCount} tasks left to do</span>
          </div>
        )}
      </header>

      <div className='mytasks-tabs' role='tablist' aria-label='Filter tasks'>
        {FILTERS.map((item) => (
          <button type='button' role='tab' aria-selected={filter === item.id} key={item.id} className={filter === item.id ? 'is-active nodrag nopan' : 'nodrag nopan'} onPointerDown={stopFlow} onClick={() => setFilter(item.id)}>{item.label}</button>
        ))}
      </div>

      <div className='mytasks-list' role='list'>
        {visibleTasks.length ? visibleTasks.map((task) => (
          <article className={`mytasks-task ${task.status === 'done' ? 'is-done' : ''}`} key={task.id} role='listitem'>
            <button type='button' className={`mytasks-check nodrag nopan ${task.status === 'done' ? 'is-checked' : ''}`} aria-label={`${task.status === 'done' ? 'Reopen' : 'Complete'} ${task.title}`} onPointerDown={stopFlow} onClick={() => saveTasks(toggleTaskCompletion(tasks, task.id))}>
              {task.status === 'done' && <svg viewBox='0 0 20 20' aria-hidden='true'><path d='m4 10 4 4 8-9' /></svg>}
            </button>
            <div className='mytasks-task-copy'>
              <span className='mytasks-task-title'>{task.title}</span>
              <span className='mytasks-task-time'><svg viewBox='0 0 20 20' aria-hidden='true'><circle cx='10' cy='10' r='7.2' /><path d='M10 5.7v4.6l3 1.8' /></svg>{task.time}</span>
            </div>
            <div className='mytasks-task-actions'>
              <button type='button' className={`mytasks-flag nodrag nopan ${task.flagged ? 'is-flagged' : ''}`} aria-label={`${task.flagged ? 'Unflag' : 'Flag'} ${task.title}`} onPointerDown={stopFlow} onClick={() => saveTasks(toggleTaskFlag(tasks, task.id))}>
                <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 21V4.5c4.8-3.2 9.2 3.1 14 0v13c-4.8 3.1-9.2-3.2-14 0' /></svg>
              </button>
              <div className='mytasks-status-wrap'>
                <button type='button' className='mytasks-status-button nodrag nopan' aria-label={`Options for ${task.title}`} aria-expanded={statusMenuId === task.id} onPointerDown={stopFlow} onClick={() => setStatusMenuId(statusMenuId === task.id ? null : task.id)}>⋯</button>
                {statusMenuId === task.id && (
                  <div className='mytasks-status-popover nodrag nopan' onPointerDown={stopFlow}>
                    {FILTERS.slice(1).map((status) => {
                      const value = status.id === 'to-do' ? 'todo' : status.id;
                      return <button type='button' key={status.id} onClick={() => { saveTasks(setTaskStatus(tasks, task.id, value)); setStatusMenuId(null); }}>{status.label}</button>;
                    })}
                    <div className='mytasks-popover-divider' />
                    <button type='button' className='is-destructive' onClick={() => deleteTask(task.id)}>Delete task</button>
                  </div>
                )}
              </div>
            </div>
          </article>
        )) : <div className='mytasks-empty'>{tasks.length === 0 ? 'No tasks yet. Add one below.' : 'No tasks in this view.'}</div>}
      </div>

      <form className='mytasks-add-form nodrag nopan' onSubmit={submitTask} onPointerDown={stopFlow}>
        <span className='mytasks-add-icon' aria-hidden='true'>+</span>
        <input className='nodrag nopan' type='text' value={draft} onChange={(event) => setDraft(event.target.value)} placeholder='Add a new task...' aria-label='New task title' />
        {draft.trim() && <button type='submit' className='mytasks-add-submit'>Add</button>}
      </form>
    </section>
  );
};

export default MyTasks;
