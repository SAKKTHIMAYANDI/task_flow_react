import { useStore } from './store';
import { Avatar, Badge, StatCard, Card, ProgressBar, Button } from './components';

export default function Dashboard({ onNavigate }) {
  const { state, dispatch } = useStore();
  const { currentUser, tasks, timeLogs, leaveRequests, users, notifications } = state;

  const isSA = currentUser.role === 'super_admin';
  const isTL = currentUser.role === 'team_lead' || isSA;

  // Compute stats
  const myTasks = tasks.filter(t => t.assignees.includes(currentUser.id));
  const teamMemberIds = isSA ? users.map(u => u.id) : users.filter(u => u.teamLeadId === currentUser.id).map(u => u.id);
  const teamTasks = isTL ? tasks.filter(t => t.assignees.some(a => teamMemberIds.includes(a))) : myTasks;
  const pending = leaveRequests.filter(l => l.status === 'pending');

  const thisMonth = new Date();
  const myLogs = timeLogs.filter(tl => {
    const d = new Date(tl.startedAt);
    return tl.userId === currentUser.id && d.getMonth() === thisMonth.getMonth();
  });
  const totalHours = myLogs.reduce((s, l) => s + l.hours, 0);

  const completedTasks = teamTasks.filter(t => t.status === 'done').length;
  const completionRate = teamTasks.length > 0 ? Math.round((completedTasks / teamTasks.length) * 100) : 0;

  const recentActivity = state.auditLogs.slice(0, 6);

  const unread = notifications.filter(n => n.userId === currentUser.id && !n.read);

  const handleApproveLeave = (id) => dispatch({ type: 'UPDATE_LEAVE', payload: { id, status: 'approved' } });
  const handleRejectLeave = (id) => dispatch({ type: 'UPDATE_LEAVE', payload: { id, status: 'rejected' } });

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
      {/* Greeting */}
      <div className="bg-blue-700 rounded-xl p-5 mb-6 text-white flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Good morning, {currentUser.name.split(' ')[0]} 👋</h2>
          <p className="text-blue-200 text-sm mt-1">
            {myTasks.filter(t => t.status !== 'done').length} active tasks · {totalHours.toFixed(1)}h logged this month
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div><div className="text-2xl font-bold">{myTasks.length}</div><div className="text-xs text-blue-200">My Tasks</div></div>
          <div><div className="text-2xl font-bold">{totalHours.toFixed(0)}h</div><div className="text-xs text-blue-200">This Month</div></div>
          {isTL && <div><div className="text-2xl font-bold">{pending.length}</div><div className="text-xs text-blue-200">Pending Leaves</div></div>}
        </div>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Tasks" value={teamTasks.length} icon="📋" sub={`${teamTasks.filter(t => t.status === 'in_progress').length} in progress`} subColor="text-blue-500" />
        <StatCard label="Completed" value={completedTasks} icon="✅" sub={`${completionRate}% completion rate`} subColor="text-green-500" />
        <StatCard label="Hours Tracked" value={`${totalHours.toFixed(0)}h`} icon="⏱" sub="This month" />
        {isTL
          ? <StatCard label="Pending Leaves" value={pending.length} icon="🌴" sub={pending.length > 0 ? "Needs review" : "All clear"} subColor={pending.length > 0 ? "text-amber-500" : "text-green-500"} />
          : <StatCard label="Unread Alerts" value={unread.length} icon="🔔" sub={unread.length > 0 ? "Check notifications" : "All read"} subColor={unread.length > 0 ? "text-amber-500" : "text-green-500"} />
        }
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* My tasks */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 text-sm">My Tasks</h3>
            <button onClick={() => onNavigate('tasks')} className="text-xs text-blue-600 hover:text-blue-800">View all →</button>
          </div>
          {myTasks.filter(t => t.status !== 'done').slice(0, 5).map(task => (
            <div key={task.id} className="flex items-center gap-2 py-2 border-b border-gray-100 last:border-0">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.priority === 'critical' ? 'bg-red-500' : task.priority === 'high' ? 'bg-amber-500' : task.priority === 'medium' ? 'bg-blue-500' : 'bg-gray-400'}`} />
              <span className="text-sm text-gray-700 flex-1 truncate">{task.title}</span>
              <Badge type={task.priority}>{task.priority}</Badge>
              <span className="text-xs text-gray-400">{task.dueDate}</span>
            </div>
          ))}
          {myTasks.filter(t => t.status !== 'done').length === 0 && <p className="text-sm text-gray-400 text-center py-4">No active tasks 🎉</p>}
        </Card>

        {/* Team utilization or Recent activity */}
        {isTL ? (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 text-sm">Team Utilization</h3>
              <button onClick={() => onNavigate('analytics')} className="text-xs text-blue-600 hover:text-blue-800">Analytics →</button>
            </div>
            {users.filter(u => isSA ? true : u.teamLeadId === currentUser.id).slice(0, 5).map(u => {
              const hrs = timeLogs.filter(tl => tl.userId === u.id).reduce((s, tl) => s + tl.hours, 0);
              return (
                <div key={u.id} className="flex items-center gap-2 py-2">
                  <Avatar name={u.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-gray-700 truncate">{u.name}</div>
                    <ProgressBar value={hrs} max={40} />
                  </div>
                  <span className="text-xs text-gray-500 w-10 text-right">{hrs.toFixed(0)}h</span>
                </div>
              );
            })}
          </Card>
        ) : (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 text-sm">Recent Activity</h3>
            </div>
            {recentActivity.slice(0, 5).map(log => {
              const actor = users.find(u => u.id === log.actorId);
              return (
                <div key={log.id} className="flex gap-2 py-2 border-b border-gray-100 last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${log.category === 'task' ? 'bg-blue-500' : log.category === 'leave' ? 'bg-green-500' : log.category === 'user' ? 'bg-purple-500' : 'bg-amber-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-600 leading-relaxed">{log.detail}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>

      {/* Pending leaves (admin/TL only) */}
      {isTL && pending.length > 0 && (
        <Card className="p-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 text-sm">Pending Leave Approvals</h3>
            <button onClick={() => onNavigate('leaves')} className="text-xs text-blue-600">View all →</button>
          </div>
          <div className="space-y-2">
            {pending.slice(0, 4).map(req => {
              const u = users.find(u => u.id === req.userId);
              return (
                <div key={req.id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                  <Avatar name={u?.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-700">{u?.name}</div>
                    <div className="text-xs text-gray-400">{req.fromDate} → {req.toDate} · {req.days} day{req.days !== 1 ? 's' : ''}</div>
                  </div>
                  <Badge type={req.type}>{req.type}</Badge>
                  <div className="flex gap-1">
                    <Button variant="success" size="sm" onClick={() => handleApproveLeave(req.id)}>✓ Approve</Button>
                    <Button variant="danger" size="sm" onClick={() => handleRejectLeave(req.id)}>✗ Reject</Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
