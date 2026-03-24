import { useState, useEffect } from 'react';
import { useStore } from './store';
import { Avatar, Button, Card, TopBar } from './components';

function ElapsedTimer({ startedAt }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setElapsed(Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)), 1000);
    return () => clearInterval(iv);
  }, [startedAt]);
  const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
  const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
  const s = String(elapsed % 60).padStart(2, '0');
  return <span className="font-mono text-2xl text-cyan-400">{h}:{m}:{s}</span>;
}

export default function TimeTracker() {
  const { state, dispatch } = useStore();
  const { timeLogs, tasks, users, currentUser, activeTimer } = state;

  const [manualForm, setManualForm] = useState({ taskId: '', description: '', hours: '', billable: true });
  const [filterUser, setFilterUser] = useState(currentUser.id);
  const isSA = currentUser.role === 'super_admin';
  const isTL = currentUser.role === 'team_lead' || isSA;

  const viewLogs = timeLogs.filter(tl => (isTL ? (filterUser === 'all' ? true : tl.userId === filterUser) : tl.userId === currentUser.id));
  const totalHours = viewLogs.reduce((s, l) => s + l.hours, 0);
  const billableHours = viewLogs.filter(l => l.billable).reduce((s, l) => s + l.hours, 0);
  const billableRate = totalHours > 0 ? Math.round((billableHours / totalHours) * 100) : 0;

  const activeTask = tasks.find(t => t.id === activeTimer?.taskId);

  const addManual = (e) => {
    e.preventDefault();
    const hrs = parseFloat(manualForm.hours);
    if (!manualForm.taskId || !hrs || hrs <= 0) return;
    dispatch({ type: 'ADD_TIME_LOG', payload: { taskId: manualForm.taskId, description: manualForm.description, hours: hrs, billable: manualForm.billable, startedAt: new Date().toISOString(), endedAt: new Date().toISOString() } });
    setManualForm({ taskId: '', description: '', hours: '', billable: true });
  };

  const userOptions = [{ value: 'all', label: 'All users' }, ...users.map(u => ({ value: u.id, label: u.name }))];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Time Tracker" subtitle="Log and manage time entries">
        {isTL && (
          <select value={filterUser} onChange={e => setFilterUser(e.target.value)} className="text-sm px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
            {userOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
      </TopBar>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        {/* Active timer */}
        <div className="bg-slate-900 rounded-xl p-5">
          {activeTimer ? (
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <div className="text-slate-400 text-xs mb-1 uppercase tracking-wider">Active timer</div>
                <div className="text-white font-medium text-sm mb-2 truncate">{activeTask?.title || 'Unknown task'}</div>
                <ElapsedTimer startedAt={activeTimer.startedAt} />
              </div>
              <Button variant="danger" size="lg" onClick={() => dispatch({ type: 'STOP_TIMER' })}>⏹ Stop Timer</Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="text-slate-400 text-xs mb-1">Start timer on a task</div>
                <select value={manualForm.taskId} onChange={e => setManualForm(p => ({ ...p, taskId: e.target.value }))} className="bg-slate-800 text-slate-200 text-sm rounded-lg px-3 py-2 border border-slate-700 w-full focus:outline-none">
                  <option value="">Select a task...</option>
                  {tasks.filter(t => t.assignees.includes(currentUser.id) && t.status !== 'done').map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <Button variant="success" size="lg" onClick={() => { if (manualForm.taskId) dispatch({ type: 'START_TIMER', payload: { taskId: manualForm.taskId } }); }} disabled={!manualForm.taskId}>▶ Start</Button>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-4 text-center"><div className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</div><div className="text-xs text-gray-500">Total Logged</div></Card>
          <Card className="p-4 text-center"><div className="text-2xl font-bold text-blue-600">{billableHours.toFixed(1)}h</div><div className="text-xs text-gray-500">Billable</div></Card>
          <Card className="p-4 text-center"><div className="text-2xl font-bold text-gray-400">{(totalHours - billableHours).toFixed(1)}h</div><div className="text-xs text-gray-500">Non-billable</div></Card>
          <Card className="p-4 text-center"><div className="text-2xl font-bold text-green-600">{billableRate}%</div><div className="text-xs text-gray-500">Billable Rate</div></Card>
        </div>

        {/* Manual entry */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Manual Time Entry</h3>
          <form onSubmit={addManual} className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-36">
              <label className="block text-xs font-medium text-gray-500 mb-1">Task</label>
              <select value={manualForm.taskId} onChange={e => setManualForm(p => ({ ...p, taskId: e.target.value }))} required className="w-full text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                <option value="">Select task...</option>
                {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
            <div className="w-32">
              <label className="block text-xs font-medium text-gray-500 mb-1">Hours</label>
              <input type="number" min="0.1" max="24" step="0.25" value={manualForm.hours} onChange={e => setManualForm(p => ({ ...p, hours: e.target.value }))} required placeholder="e.g. 2.5" className="w-full text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg" />
            </div>
            <div className="flex-1 min-w-36">
              <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
              <input type="text" value={manualForm.description} onChange={e => setManualForm(p => ({ ...p, description: e.target.value }))} placeholder="What did you work on?" className="w-full text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg" />
            </div>
            <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer mb-0.5">
              <input type="checkbox" checked={manualForm.billable} onChange={e => setManualForm(p => ({ ...p, billable: e.target.checked }))} className="rounded" />
              Billable
            </label>
            <Button variant="primary" type="submit">Add Entry</Button>
          </form>
        </Card>

        {/* Time log table */}
        <Card>
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">Time Log ({viewLogs.length} entries)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  {isTL && <th className="text-left px-4 py-2 font-medium">User</th>}
                  <th className="text-left px-4 py-2 font-medium">Task</th>
                  <th className="text-left px-4 py-2 font-medium">Description</th>
                  <th className="text-left px-4 py-2 font-medium">Date</th>
                  <th className="text-right px-4 py-2 font-medium">Hours</th>
                  <th className="text-left px-4 py-2 font-medium">Type</th>
                  <th className="text-left px-4 py-2 font-medium">Billable</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {viewLogs.slice().reverse().map(log => {
                  const task = tasks.find(t => t.id === log.taskId);
                  const user = users.find(u => u.id === log.userId);
                  return (
                    <tr key={log.id} className="border-t border-gray-100 hover:bg-gray-50">
                      {isTL && <td className="px-4 py-2.5"><div className="flex items-center gap-2"><Avatar name={user?.name} size="xs" /><span className="text-xs">{user?.name}</span></div></td>}
                      <td className="px-4 py-2.5"><span className="text-gray-700 font-medium truncate max-w-xs block">{task?.title || 'Unknown'}</span></td>
                      <td className="px-4 py-2.5 text-gray-500">{log.description || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-400 text-xs">{new Date(log.startedAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-gray-800">{log.hours.toFixed(2)}h</td>
                      <td className="px-4 py-2.5"><span className={`text-xs px-1.5 py-0.5 rounded ${log.isManual ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{log.isManual ? 'Manual' : 'Timer'}</span></td>
                      <td className="px-4 py-2.5"><span className={`text-xs ${log.billable ? 'text-green-600' : 'text-gray-400'}`}>{log.billable ? '✓ Yes' : '✗ No'}</span></td>
                      <td className="px-4 py-2.5"><button onClick={() => dispatch({ type: 'DELETE_TIME_LOG', payload: log.id })} className="text-xs text-red-400 hover:text-red-600">Delete</button></td>
                    </tr>
                  );
                })}
                {viewLogs.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No time logs yet</td></tr>}
              </tbody>
              {viewLogs.length > 0 && (
                <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                  <tr>
                    <td colSpan={isTL ? 4 : 3} className="px-4 py-2 text-xs font-semibold text-gray-500">Totals</td>
                    <td className="px-4 py-2 text-right font-bold text-gray-800">{totalHours.toFixed(2)}h</td>
                    <td colSpan={3} className="px-4 py-2 text-xs text-gray-500">Billable: {billableHours.toFixed(2)}h ({billableRate}%)</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
