import { useState, useCallback } from 'react';
import { useStore, STATUSES, PRIORITIES } from './store';
import { Avatar, Badge, Button, Modal, Input, Select, Textarea, Card, ProgressBar, TopBar } from './components';

const COLS = ['todo', 'in_progress', 'review', 'done'];
const COL_COLORS = { todo: 'bg-gray-400', in_progress: 'bg-blue-500', review: 'bg-amber-500', done: 'bg-green-500' };

function TaskCard({ task, users, onClick, onMove }) {
  const assigneeUsers = users.filter(u => task.assignees.includes(u.id));
  const doneSubtasks = task.subtasks.filter(st => st.done).length;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  return (
    <div onClick={onClick} className="bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all group">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex gap-1 mb-1 flex-wrap">
            <Badge type={task.priority}>{task.priority}</Badge>
            {task.tags?.map(t => <span key={t} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">{t}</span>)}
          </div>
          <p className="text-sm font-medium text-gray-800 leading-tight">{task.title}</p>
        </div>
        <div className="opacity-0 group-hover:opacity-100 flex gap-0.5 ml-1 flex-shrink-0">
          {COLS.filter(s => s !== task.status).map(s => (
            <button key={s} title={`Move to ${STATUSES[s]}`} onClick={e => { e.stopPropagation(); onMove(task.id, s); }}
              className="text-xs px-1 py-0.5 rounded bg-gray-100 hover:bg-blue-100 text-gray-400 hover:text-blue-600">→</button>
          ))}
        </div>
      </div>
      {task.subtasks.length > 0 && (
        <div className="mb-2">
          <div className="flex justify-between text-xs text-gray-400 mb-0.5">
            <span>{doneSubtasks}/{task.subtasks.length} subtasks</span>
          </div>
          <ProgressBar value={doneSubtasks} max={task.subtasks.length} height="h-1" />
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <div className="flex -space-x-1">
          {assigneeUsers.slice(0, 3).map(u => <Avatar key={u.id} name={u.name} size="xs" />)}
          {assigneeUsers.length > 3 && <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">+{assigneeUsers.length - 3}</div>}
        </div>
        <div className="flex items-center gap-2">
          {task.timeLogged > 0 && <span className="text-xs text-gray-400">⏱ {task.timeLogged.toFixed(1)}h</span>}
          {task.dueDate && <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>{isOverdue ? '⚠ ' : ''}{task.dueDate}</span>}
        </div>
      </div>
    </div>
  );
}

function TaskModal({ task, onClose }) {
  const { state, dispatch } = useStore();
  const { users, currentUser, timeLogs, activeTimer } = state;
  const [comment, setComment] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ title: task.title, description: task.description, dueDate: task.dueDate, priority: task.priority });

  const assigneeUsers = users.filter(u => task.assignees.includes(u.id));
  const myLogs = timeLogs.filter(tl => tl.taskId === task.id);
  const totalLogged = myLogs.reduce((s, l) => s + l.hours, 0);
  const isTimerRunning = activeTimer?.taskId === task.id;

  const save = () => {
    dispatch({ type: 'UPDATE_TASK', payload: { id: task.id, ...editData } });
    setEditing(false);
  };

  const addComment = () => {
    if (!comment.trim()) return;
    dispatch({ type: 'ADD_COMMENT', payload: { taskId: task.id, text: comment } });
    setComment('');
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    dispatch({ type: 'ADD_SUBTASK', payload: { taskId: task.id, title: newSubtask } });
    setNewSubtask('');
  };

  return (
    <div className="flex gap-5 max-h-[70vh]">
      {/* Left */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4">
        {editing ? (
          <div className="space-y-3">
            <Input label="Title" value={editData.title} onChange={e => setEditData(p => ({ ...p, title: e.target.value }))} />
            <Textarea label="Description" value={editData.description} onChange={e => setEditData(p => ({ ...p, description: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Priority" value={editData.priority} onChange={e => setEditData(p => ({ ...p, priority: e.target.value }))} options={Object.keys(PRIORITIES).map(k => ({ value: k, label: PRIORITIES[k] }))} />
              <Input label="Due Date" type="date" value={editData.dueDate} onChange={e => setEditData(p => ({ ...p, dueDate: e.target.value }))} />
            </div>
            <div className="flex gap-2"><Button variant="primary" onClick={save}>Save</Button><Button onClick={() => setEditing(false)}>Cancel</Button></div>
          </div>
        ) : (
          <div>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex gap-1 mb-1 flex-wrap">
                  <Badge type={task.priority}>{task.priority}</Badge>
                  <Badge type={task.status}>{STATUSES[task.status]}</Badge>
                  {task.billable && <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded">Billable</span>}
                </div>
                <h2 className="text-base font-semibold text-gray-900">{task.title}</h2>
              </div>
              <Button size="sm" onClick={() => setEditing(true)}>Edit</Button>
            </div>
            {task.description && <p className="text-sm text-gray-600 mt-2 leading-relaxed">{task.description}</p>}
          </div>
        )}

        {/* Timer */}
        <div className="bg-slate-900 rounded-lg p-3 flex items-center gap-3">
          <div className="flex-1">
            <div className="text-xs text-slate-400 mb-0.5">Time tracking</div>
            <div className="text-lg font-mono text-cyan-400">{isTimerRunning ? 'Timer running...' : `${totalLogged.toFixed(2)}h logged`}</div>
          </div>
          {isTimerRunning
            ? <Button size="sm" variant="danger" onClick={() => dispatch({ type: 'STOP_TIMER' })}>⏹ Stop</Button>
            : <Button size="sm" variant="success" onClick={() => dispatch({ type: 'START_TIMER', payload: { taskId: task.id } })}>▶ Start</Button>
          }
        </div>

        {/* Subtasks */}
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subtasks ({task.subtasks.filter(s => s.done).length}/{task.subtasks.length})</h4>
          <div className="space-y-1">
            {task.subtasks.map(st => (
              <div key={st.id} className="flex items-center gap-2 py-1.5 border-b border-gray-100">
                <button onClick={() => dispatch({ type: 'TOGGLE_SUBTASK', payload: { taskId: task.id, subtaskId: st.id } })}
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${st.done ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'}`}>
                  {st.done && <span className="text-xs">✓</span>}
                </button>
                <span className={`text-sm ${st.done ? 'line-through text-gray-400' : 'text-gray-700'}`}>{st.title}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <input value={newSubtask} onChange={e => setNewSubtask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSubtask()} placeholder="Add subtask..." className="flex-1 text-sm px-2 py-1.5 bg-gray-50 border border-gray-200 rounded" />
            <Button size="sm" onClick={addSubtask}>Add</Button>
          </div>
        </div>

        {/* Comments */}
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Comments ({task.comments.length})</h4>
          <div className="space-y-2 mb-3">
            {task.comments.map(c => {
              const u = users.find(u => u.id === c.userId);
              return (
                <div key={c.id} className="flex gap-2">
                  <Avatar name={u?.name} size="sm" />
                  <div className="bg-gray-50 rounded-lg px-3 py-2 flex-1">
                    <div className="flex gap-2 items-baseline mb-1">
                      <span className="text-xs font-medium text-gray-700">{u?.name}</span>
                      <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-sm text-gray-600">{c.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && addComment()} placeholder="Add a comment..." className="flex-1 text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg" />
            <Button size="sm" variant="primary" onClick={addComment}>Send</Button>
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <div className="w-44 flex-shrink-0 space-y-4 text-sm">
        <div><div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Assignees</div>
          <div className="space-y-1.5">{assigneeUsers.map(u => <div key={u.id} className="flex items-center gap-2"><Avatar name={u.name} size="xs" /><div><div className="text-xs font-medium">{u.name}</div><div className="text-xs text-gray-400">{u.dept}</div></div></div>)}</div>
        </div>
        <div className="border-t border-gray-100 pt-3"><div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Due Date</div><div className="text-sm text-gray-700">{task.dueDate || 'Not set'}</div></div>
        <div className="border-t border-gray-100 pt-3"><div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Status</div>
          <Select value={task.status} onChange={e => dispatch({ type: 'MOVE_TASK', payload: { taskId: task.id, status: e.target.value } })} options={COLS.map(s => ({ value: s, label: STATUSES[s] }))} />
        </div>
        <div className="border-t border-gray-100 pt-3"><div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Time Logs</div>
          {myLogs.slice(-3).map(l => <div key={l.id} className="text-xs text-gray-500 py-0.5">{l.hours.toFixed(1)}h - {new Date(l.startedAt).toLocaleDateString()}</div>)}
          <div className="text-xs font-medium text-gray-700 mt-1">Total: {totalLogged.toFixed(1)}h</div>
        </div>
      </div>
    </div>
  );
}

function AddTaskModal({ boardId, onClose }) {
  const { state, dispatch } = useStore();
  const { users, currentUser } = state;
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '', assignees: [currentUser.id], tags: '', billable: true });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    dispatch({ type: 'ADD_TASK', payload: { ...form, boardId, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), createdBy: currentUser.id } });
    onClose();
  };

  const canAssign = currentUser.role !== 'user';
  return (
    <form onSubmit={submit} className="space-y-3">
      <Input label="Task Title" value={form.title} onChange={e => set('title', e.target.value)} required placeholder="Enter task title..." />
      <Textarea label="Description" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional description..." />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Priority" value={form.priority} onChange={e => set('priority', e.target.value)} options={Object.keys(PRIORITIES).map(k => ({ value: k, label: PRIORITIES[k] }))} />
        <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)} options={COLS.map(s => ({ value: s, label: STATUSES[s] }))} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Due Date" type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
        <Input label="Tags (comma-separated)" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="Dev, API, Bug" />
      </div>
      {canAssign && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Assignees</label>
          <div className="space-y-1 max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2">
            {users.filter(u => u.status === 'active').map(u => (
              <label key={u.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                <input type="checkbox" checked={form.assignees.includes(u.id)} onChange={e => set('assignees', e.target.checked ? [...form.assignees, u.id] : form.assignees.filter(id => id !== u.id))} className="rounded" />
                <Avatar name={u.name} size="xs" />
                <span className="text-sm text-gray-700">{u.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
        <input type="checkbox" checked={form.billable} onChange={e => set('billable', e.target.checked)} className="rounded" />
        Billable task
      </label>
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit">Create Task</Button>
      </div>
    </form>
  );
}

export default function Boards() {
  const { state, dispatch } = useStore();
  const { boards, tasks, users, currentUser } = state;
  const [selectedBoard, setSelectedBoard] = useState(boards[0]?.id || null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddBoard, setShowAddBoard] = useState(false);
  const [boardForm, setBoardForm] = useState({ name: '', description: '', color: '#3B82F6' });
  const [filter, setFilter] = useState('all');
  const [searchQ, setSearchQ] = useState('');

  const board = boards.find(b => b.id === selectedBoard);
  const isSA = currentUser.role === 'super_admin';
  const isTL = currentUser.role === 'team_lead' || isSA;

  let boardTasks = tasks.filter(t => t.boardId === selectedBoard);
  if (filter === 'mine') boardTasks = boardTasks.filter(t => t.assignees.includes(currentUser.id));
  if (filter === 'high') boardTasks = boardTasks.filter(t => t.priority === 'critical' || t.priority === 'high');
  if (filter === 'overdue') boardTasks = boardTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done');
  if (searchQ) boardTasks = boardTasks.filter(t => t.title.toLowerCase().includes(searchQ.toLowerCase()));

  const addBoard = (e) => {
    e.preventDefault();
    dispatch({ type: 'ADD_BOARD', payload: boardForm });
    setBoardForm({ name: '', description: '', color: '#3B82F6' });
    setShowAddBoard(false);
  };

  const currentTask = tasks.find(t => t.id === selectedTask);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title={board?.name || 'Boards'} subtitle={board ? `${boardTasks.length} tasks` : ''}>
        <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search tasks..." className="text-sm px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg w-40" />
        {['all', 'mine', 'high', 'overdue'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`text-xs px-2.5 py-1.5 rounded-lg border ${filter === f ? 'bg-blue-700 text-white border-transparent' : 'border-gray-200 text-gray-600'}`}>
            {f === 'all' ? 'All' : f === 'mine' ? 'Mine' : f === 'high' ? 'High Priority' : 'Overdue'}
          </button>
        ))}
        {isTL && <Button variant="primary" size="sm" onClick={() => setShowAddTask(true)}>+ Add Task</Button>}
      </TopBar>

      <div className="flex flex-1 min-h-0">
        {/* Board list */}
        <div className="w-44 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Boards</p>
            {boards.map(b => (
              <button key={b.id} onClick={() => setSelectedBoard(b.id)} className={`w-full text-left px-2.5 py-2 rounded-lg text-sm mb-1 flex items-center gap-2 ${selectedBoard === b.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: b.color }} />
                <span className="truncate">{b.name}</span>
              </button>
            ))}
          </div>
          {isTL && <button onClick={() => setShowAddBoard(true)} className="m-3 text-xs text-blue-600 hover:text-blue-800 text-center py-1.5 border border-dashed border-blue-300 rounded-lg">+ New Board</button>}
        </div>

        {/* Kanban columns */}
        <div className="flex-1 overflow-x-auto bg-gray-50 p-4">
          <div className="flex gap-4 h-full min-w-max">
            {COLS.map(col => {
              const colTasks = boardTasks.filter(t => t.status === col);
              return (
                <div key={col} className="w-60 flex flex-col">
                  <div className="flex items-center gap-2 mb-3 px-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${COL_COLORS[col]}`} />
                    <span className="text-sm font-semibold text-gray-700">{STATUSES[col]}</span>
                    <span className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full ml-auto">{colTasks.length}</span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {colTasks.map(task => (
                      <TaskCard key={task.id} task={task} users={users} onClick={() => setSelectedTask(task.id)} onMove={(id, status) => dispatch({ type: 'MOVE_TASK', payload: { taskId: id, status } })} />
                    ))}
                  </div>
                  {isTL && (
                    <button onClick={() => { setShowAddTask(true); }} className="mt-2 w-full py-2 text-xs text-gray-400 hover:text-gray-600 border border-dashed border-gray-300 rounded-lg hover:border-gray-400">
                      + Add task
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Task Detail Modal */}
      <Modal isOpen={!!selectedTask && !!currentTask} onClose={() => setSelectedTask(null)} title={currentTask?.title || ''} size="xl">
        {currentTask && <TaskModal task={currentTask} onClose={() => setSelectedTask(null)} />}
      </Modal>

      {/* Add Task Modal */}
      <Modal isOpen={showAddTask} onClose={() => setShowAddTask(false)} title="Add New Task" size="lg">
        <AddTaskModal boardId={selectedBoard} onClose={() => setShowAddTask(false)} />
      </Modal>

      {/* Add Board Modal */}
      <Modal isOpen={showAddBoard} onClose={() => setShowAddBoard(false)} title="Create Board">
        <form onSubmit={addBoard} className="space-y-3">
          <Input label="Board Name" value={boardForm.name} onChange={e => setBoardForm(p => ({ ...p, name: e.target.value }))} required />
          <Textarea label="Description" value={boardForm.description} onChange={e => setBoardForm(p => ({ ...p, description: e.target.value }))} rows={2} />
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Color</label><input type="color" value={boardForm.color} onChange={e => setBoardForm(p => ({ ...p, color: e.target.value }))} className="h-9 w-20 rounded border border-gray-200" /></div>
          <div className="flex justify-end gap-2 pt-2"><Button onClick={() => setShowAddBoard(false)}>Cancel</Button><Button variant="primary" type="submit">Create</Button></div>
        </form>
      </Modal>
    </div>
  );
}
