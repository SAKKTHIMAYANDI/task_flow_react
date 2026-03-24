import { useState } from 'react';
import { useStore, ROLES, LEAVE_TYPES } from './store';
import { Avatar, Badge, Button, Modal, Input, Select, Card, StatCard, ProgressBar, TopBar, EmptyState } from './components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

/* ─── USER MANAGEMENT ─── */
export function UserManagement() {
  const { state, dispatch } = useStore();
  const { users, currentUser } = state;
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [form, setForm] = useState({ name: '', email: '', role: 'user', dept: 'Engineering', teamLeadId: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const depts = [...new Set(users.map(u => u.dept))];
  let filtered = users;
  if (search) filtered = filtered.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  if (filterDept !== 'all') filtered = filtered.filter(u => u.dept === filterDept);
  if (filterRole !== 'all') filtered = filtered.filter(u => u.role === filterRole);

  const openAdd = () => { setEditUser(null); setForm({ name: '', email: '', role: 'user', dept: 'Engineering', teamLeadId: '' }); setShowModal(true); };
  const openEdit = (u) => { setEditUser(u); setForm({ name: u.name, email: u.email, role: u.role, dept: u.dept, teamLeadId: u.teamLeadId || '' }); setShowModal(true); };

  const save = (e) => {
    e.preventDefault();
    if (editUser) dispatch({ type: 'UPDATE_USER', payload: { id: editUser.id, ...form } });
    else dispatch({ type: 'ADD_USER', payload: form });
    setShowModal(false);
  };

  const tls = users.filter(u => u.role === 'team_lead' || u.role === 'super_admin');

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="User Management" subtitle={`${users.length} users across ${depts.length} departments`}>
        <Button variant="primary" onClick={openAdd}>+ Invite User</Button>
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Users" value={users.length} icon="👥" />
          <StatCard label="Super Admins" value={users.filter(u => u.role === 'super_admin').length} icon="🔑" />
          <StatCard label="Team Leads" value={users.filter(u => u.role === 'team_lead').length} icon="🏷" />
          <StatCard label="Pending Invites" value={users.filter(u => u.status === 'pending').length} icon="📧" sub="Awaiting signup" subColor="text-amber-500" />
        </div>
        <Card>
          <div className="p-3 border-b border-gray-100 flex gap-3 flex-wrap">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email..." className="flex-1 min-w-40 text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg" />
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <option value="all">All Departments</option>
              {depts.map(d => <option key={d}>{d}</option>)}
            </select>
            <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <option value="all">All Roles</option>
              {Object.keys(ROLES).map(r => <option key={r} value={r}>{ROLES[r]}</option>)}
            </select>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium">User</th>
                <th className="text-left px-4 py-2.5 font-medium">Role</th>
                <th className="text-left px-4 py-2.5 font-medium">Department</th>
                <th className="text-left px-4 py-2.5 font-medium">Reports to</th>
                <th className="text-left px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const tl = users.find(x => x.id === u.teamLeadId);
                return (
                  <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar name={u.name} size="md" /><div><div className="font-medium text-gray-800">{u.name}</div><div className="text-xs text-gray-400">{u.email}</div></div></div></td>
                    <td className="px-4 py-3"><Badge type={u.role}>{ROLES[u.role]}</Badge></td>
                    <td className="px-4 py-3"><span className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded">{u.dept}</span></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{tl ? tl.name : '—'}</td>
                    <td className="px-4 py-3"><Badge type={u.status}>{u.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => openEdit(u)}>Edit</Button>
                        {u.id !== currentUser.id && (
                          u.status === 'active'
                            ? <Button size="sm" variant="danger" onClick={() => dispatch({ type: 'UPDATE_USER', payload: { id: u.id, status: 'inactive' } })}>Deactivate</Button>
                            : <Button size="sm" variant="success" onClick={() => dispatch({ type: 'UPDATE_USER', payload: { id: u.id, status: 'active' } })}>Activate</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Edit User' : 'Invite New User'}>
        <form onSubmit={save} className="space-y-3">
          <Input label="Full Name" value={form.name} onChange={e => set('name', e.target.value)} required />
          <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Role" value={form.role} onChange={e => set('role', e.target.value)} options={Object.keys(ROLES).map(k => ({ value: k, label: ROLES[k] }))} required />
            <Select label="Department" value={form.dept} onChange={e => set('dept', e.target.value)} options={[...depts, 'Other'].map(d => ({ value: d, label: d }))} required />
          </div>
          <Select label="Reports To (Team Lead)" value={form.teamLeadId} onChange={e => set('teamLeadId', e.target.value)} options={[{ value: '', label: 'None' }, ...tls.map(u => ({ value: u.id, label: u.name }))]} />
          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">{editUser ? 'Save Changes' : 'Send Invite'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ─── LEAVE ALLOCATION ─── */
export function LeaveAllocation() {
  const { state, dispatch } = useStore();
  const { leaveAllocations, users } = state;
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const startEdit = (la) => { setEditId(la.userId); setEditForm({ casual: la.casual, sick: la.sick, paid: la.paid, carryForward: la.carryForward }); };
  const saveEdit = () => { dispatch({ type: 'UPDATE_LEAVE_ALLOCATION', payload: { userId: editId, ...editForm } }); setEditId(null); };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Yearly Leave Allocation" subtitle="FY 2026 — per-employee quotas">
        <Button variant="primary">Save All Changes</Button>
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        <div className="grid grid-cols-3 gap-4 mb-4">
          {[['🌴', 'Casual Leave', '10 days / year, max 3 per request, carry-forward 5'], ['🤒', 'Sick Leave', '6 days / year, no carry-forward, medical cert required'], ['💵', 'Paid Leave', '15 days / year, max 10 per request, encashable']].map(([icon, name, desc]) => (
            <Card key={name} className="p-4"><div className="text-2xl mb-2">{icon}</div><div className="font-semibold text-sm text-gray-800 mb-1">{name}</div><div className="text-xs text-gray-500">{desc}</div></Card>
          ))}
        </div>
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Employee</th>
                <th className="text-center px-4 py-3 font-medium">Casual</th>
                <th className="text-center px-4 py-3 font-medium">Sick</th>
                <th className="text-center px-4 py-3 font-medium">Paid</th>
                <th className="text-center px-4 py-3 font-medium">Carry Fwd</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaveAllocations.map(la => {
                const u = users.find(u => u.id === la.userId);
                const isEditing = editId === la.userId;
                return (
                  <tr key={la.userId} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar name={u?.name} size="sm" /><div><div className="font-medium">{u?.name}</div><div className="text-xs text-gray-400">{u?.dept}</div></div></div></td>
                    {['casual', 'sick', 'paid'].map(key => (
                      <td key={key} className="px-4 py-3 text-center">
                        {isEditing
                          ? <input type="number" min="0" max="30" value={editForm[key]} onChange={e => setEditForm(p => ({ ...p, [key]: parseInt(e.target.value) || 0 }))} className="w-14 text-center text-sm px-2 py-1 border border-blue-300 rounded bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                          : <div className="text-center"><div className="text-sm font-medium">{la[key]}</div><div className="text-xs text-gray-400">{la[`${key}Used`]} used</div><ProgressBar value={la[`${key}Used`]} max={la[key]} height="h-1" className="mt-1" /></div>
                        }
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      {isEditing
                        ? <input type="number" min="0" max="15" value={editForm.carryForward} onChange={e => setEditForm(p => ({ ...p, carryForward: parseInt(e.target.value) || 0 }))} className="w-14 text-center text-sm px-2 py-1 border border-blue-300 rounded bg-blue-50 focus:outline-none" />
                        : <span className={`text-xs px-2 py-0.5 rounded font-medium ${la.carryForward > 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>{la.carryForward > 0 ? `+${la.carryForward}d` : 'None'}</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      {isEditing
                        ? <div className="flex gap-1"><Button size="sm" variant="primary" onClick={saveEdit}>Save</Button><Button size="sm" onClick={() => setEditId(null)}>Cancel</Button></div>
                        : <Button size="sm" onClick={() => startEdit(la)}>Edit</Button>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

/* ─── NOTIFICATIONS ─── */
export function Notifications() {
  const { state, dispatch } = useStore();
  const { notifications, currentUser } = state;
  const myNotifs = notifications.filter(n => n.userId === currentUser.id);
  const unread = myNotifs.filter(n => !n.read);
  const iconMap = { task_assigned: '📋', task_overdue: '⚠️', comment: '💬', leave_approved: '✅', leave_rejected: '❌', leave_request: '🌴' };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Notifications" subtitle={`${unread.length} unread`}>
        {unread.length > 0 && <Button size="sm" onClick={() => dispatch({ type: 'MARK_ALL_READ' })}>Mark all read</Button>}
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        <Card>
          {myNotifs.length === 0 && <EmptyState icon="🔔" title="No notifications" desc="You're all caught up!" />}
          {myNotifs.slice().reverse().map(n => (
            <div key={n.id} onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id })} className={`flex gap-3 px-4 py-3.5 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/30' : ''}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 ${!n.read ? 'bg-blue-100' : 'bg-gray-100'}`}>{iconMap[n.type] || '📌'}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-gray-800">{n.title}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0">{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{n.body}</p>
              </div>
              {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ─── AUDIT LOG ─── */
export function AuditLog() {
  const { state } = useStore();
  const { auditLogs, users } = state;
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const catColors = { task: 'task', leave: 'leave', user: 'user', time: 'time', system: 'system' };
  const iconMap = { task: '📋', leave: '🌴', user: '👤', time: '⏱', system: '⚙️' };
  let logs = auditLogs;
  if (filterCat !== 'all') logs = logs.filter(l => l.category === filterCat);
  if (search) logs = logs.filter(l => l.detail.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Audit Log" subtitle={`${auditLogs.length} events recorded`}>
        <Button size="sm">Export CSV</Button>
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4">
        <Card className="p-3 flex gap-3 flex-wrap">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search actions..." className="flex-1 min-w-40 text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg" />
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="text-sm px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
            <option value="all">All Categories</option>
            {['task', 'leave', 'user', 'time', 'system'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Card>
        <Card>
          {logs.map(log => {
            const actor = users.find(u => u.id === log.actorId);
            return (
              <div key={log.id} className="flex gap-3 px-4 py-3.5 border-b border-gray-100 last:border-0">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm flex-shrink-0">{iconMap[log.category] || '📌'}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{log.detail}</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString()}</span>
                    <span className="text-xs text-gray-400">{actor?.name || 'System'}</span>
                    <span className="text-xs text-gray-400">{log.ip}</span>
                    <Badge type={log.category}>{log.category}</Badge>
                  </div>
                </div>
              </div>
            );
          })}
          {logs.length === 0 && <EmptyState icon="📑" title="No audit logs" desc="Recorded actions will appear here" />}
        </Card>
      </div>
    </div>
  );
}

/* ─── ANALYTICS ─── */
export function Analytics() {
  const { state } = useStore();
  const { tasks, timeLogs, users } = state;
  const completed = tasks.filter(t => t.status === 'done').length;
  const total = tasks.length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const totalHours = timeLogs.reduce((s, l) => s + l.hours, 0);
  const billableHours = timeLogs.filter(l => l.billable).reduce((s, l) => s + l.hours, 0);
  const billableRate = totalHours > 0 ? Math.round((billableHours / totalHours) * 100) : 0;

  const statusData = [
    { name: 'To Do', value: tasks.filter(t => t.status === 'todo').length, fill: '#94A3B8' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, fill: '#3B82F6' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, fill: '#F59E0B' },
    { name: 'Done', value: tasks.filter(t => t.status === 'done').length, fill: '#22C55E' },
  ];

  const userHours = users.slice(0, 6).map(u => ({
    name: u.name.split(' ')[0],
    hours: Math.round(timeLogs.filter(tl => tl.userId === u.id).reduce((s, l) => s + l.hours, 0) * 10) / 10,
    tasks: tasks.filter(t => t.assignees.includes(u.id)).length,
  }));

  const pieData = [
    { name: 'Billable', value: Math.round(billableHours * 10) / 10, fill: '#3B82F6' },
    { name: 'Non-billable', value: Math.round((totalHours - billableHours) * 10) / 10, fill: '#E2E8F0' },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Analytics & Reports" subtitle="All teams · FY 2026">
        <Button size="sm">Export PDF</Button>
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        <div className="grid grid-cols-5 gap-4">
          <StatCard label="Tasks Created" value={total} icon="📋" sub={`${completed} completed`} subColor="text-green-500" />
          <StatCard label="Completion Rate" value={`${rate}%`} icon="✅" sub={rate >= 70 ? "On track" : "Needs attention"} subColor={rate >= 70 ? "text-green-500" : "text-amber-500"} />
          <StatCard label="Hours Tracked" value={`${totalHours.toFixed(0)}h`} icon="⏱" />
          <StatCard label="Billable Rate" value={`${billableRate}%`} icon="💰" sub={`${billableHours.toFixed(0)}h billable`} subColor="text-blue-500" />
          <StatCard label="Team Members" value={users.length} icon="👥" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">Team Hours Logged</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={userHours}><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="hours" fill="#3B82F6" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">Task Status Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie><Tooltip /><Legend /></PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Team Performance</h3>
          <div className="space-y-3">
            {userHours.sort((a, b) => b.hours - a.hours).map(u => (
              <div key={u.name} className="flex items-center gap-3">
                <div className="w-20 text-sm text-gray-600">{u.name}</div>
                <div className="flex-1"><ProgressBar value={u.hours} max={Math.max(...userHours.map(x => x.hours), 1)} /></div>
                <div className="text-sm font-medium text-gray-800 w-12 text-right">{u.hours}h</div>
                <div className="text-xs text-gray-400 w-16">{u.tasks} tasks</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ─── ALL TASKS ─── */
export function AllTasks({ onNavigate }) {
  const { state, dispatch } = useStore();
  const { tasks, boards, users, currentUser } = state;
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const isTL = currentUser.role !== 'user';

  let filtered = currentUser.role === 'user' ? tasks.filter(t => t.assignees.includes(currentUser.id)) : tasks;
  if (filterStatus !== 'all') filtered = filtered.filter(t => t.status === filterStatus);
  if (filterPriority !== 'all') filtered = filtered.filter(t => t.priority === filterPriority);
  if (search) filtered = filtered.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="All Tasks" subtitle={`${filtered.length} tasks`}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="text-sm px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg w-40" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="text-sm px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
          <option value="all">All Status</option>
          {['todo', 'in_progress', 'review', 'done'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="text-sm px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
          <option value="all">All Priority</option>
          {['critical', 'high', 'medium', 'low'].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        {isTL && <Button variant="primary" size="sm" onClick={() => onNavigate('boards')}>+ New Task</Button>}
      </TopBar>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium">Task</th>
                <th className="text-left px-4 py-2.5 font-medium">Board</th>
                <th className="text-left px-4 py-2.5 font-medium">Assignees</th>
                <th className="text-left px-4 py-2.5 font-medium">Priority</th>
                <th className="text-left px-4 py-2.5 font-medium">Status</th>
                <th className="text-left px-4 py-2.5 font-medium">Due</th>
                <th className="text-right px-4 py-2.5 font-medium">Time</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const board = boards.find(b => b.id === t.boardId);
                const assigneeUsers = users.filter(u => t.assignees.includes(u.id));
                const isOverdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
                return (
                  <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-medium text-gray-800 truncate">{t.title}</div>
                      {t.tags?.length > 0 && <div className="flex gap-1 mt-0.5">{t.tags.slice(0, 2).map(tag => <span key={tag} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">{tag}</span>)}</div>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{board?.name}</td>
                    <td className="px-4 py-3"><div className="flex -space-x-1">{assigneeUsers.slice(0, 3).map(u => <Avatar key={u.id} name={u.name} size="xs" />)}</div></td>
                    <td className="px-4 py-3"><Badge type={t.priority}>{t.priority}</Badge></td>
                    <td className="px-4 py-3"><Badge type={t.status}>{t.status.replace('_', ' ')}</Badge></td>
                    <td className="px-4 py-3"><span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>{isOverdue ? '⚠ ' : ''}{t.dueDate || '—'}</span></td>
                    <td className="px-4 py-3 text-right text-xs text-gray-500">{(t.timeLogged || 0).toFixed(1)}h</td>
                    <td className="px-4 py-3">
                      <select value={t.status} onChange={e => dispatch({ type: 'MOVE_TASK', payload: { taskId: t.id, status: e.target.value } })} className="text-xs px-2 py-1 bg-gray-50 border border-gray-200 rounded" onClick={e => e.stopPropagation()}>
                        {['todo', 'in_progress', 'review', 'done'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No tasks found</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

/* ─── SETTINGS ─── */
export function Settings() {
  const { state, dispatch } = useStore();
  const { currentUser } = state;
  const [form, setForm] = useState({ name: currentUser.name, email: currentUser.email });
  const [saved, setSaved] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({ taskAssigned: true, deadline: true, overdue: true, mention: false, leaveApproval: true, timesheetReminder: false });

  const saveProfile = (e) => {
    e.preventDefault();
    dispatch({ type: 'UPDATE_USER', payload: { id: currentUser.id, ...form } });
    dispatch({ type: 'SET_USER', payload: { ...currentUser, ...form } });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Settings" subtitle="Account preferences and notification settings" />
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Profile</h3>
          <form onSubmit={saveProfile} className="space-y-3 max-w-md">
            <Input label="Full Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            <div className="flex gap-2">
              <Button variant="primary" type="submit">Save Changes</Button>
              {saved && <span className="text-sm text-green-600 self-center">✓ Saved!</span>}
            </div>
          </form>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Notification Preferences</h3>
          <div className="space-y-3">
            {[['taskAssigned', 'Task assigned to me'], ['deadline', 'Task deadline reminder'], ['overdue', 'Task overdue alert'], ['mention', 'Comment & mention'], ['leaveApproval', 'Leave approval/rejection'], ['timesheetReminder', 'Daily timesheet reminder']].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-700">{label}</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-500">
                    <div className={`w-7 h-4 rounded-full relative transition-colors ${notifPrefs[key] ? 'bg-green-500' : 'bg-gray-300'}`} onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}>
                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-transform ${notifPrefs[key] ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                    </div>
                    In-app
                  </label>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold text-gray-800 mb-3">About</h3>
          <div className="text-sm text-gray-500 space-y-1">
            <div>TaskFlow v1.0.0</div>
            <div>Full-stack Task & Time Management System</div>
            <div>Built with React + TailwindCSS</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ─── TEAM DASHBOARD (TL view) ─── */
export function TeamDashboard() {
  const { state, dispatch } = useStore();
  const { users, tasks, timeLogs, leaveRequests, currentUser } = state;
  const isSA = currentUser.role === 'super_admin';
  const teamMembers = isSA ? users.filter(u => u.id !== currentUser.id) : users.filter(u => u.teamLeadId === currentUser.id);
  const teamTasks = tasks.filter(t => t.assignees.some(a => teamMembers.map(m => m.id).includes(a)));
  const pending = leaveRequests.filter(l => l.status === 'pending' && teamMembers.map(m => m.id).includes(l.userId));

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="My Team" subtitle={`${teamMembers.length} members`} />
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Team Members" value={teamMembers.length} icon="👥" />
          <StatCard label="Team Tasks" value={teamTasks.length} icon="📋" sub={`${teamTasks.filter(t => t.status === 'done').length} done`} subColor="text-green-500" />
          <StatCard label="Pending Leaves" value={pending.length} icon="🌴" sub={pending.length > 0 ? "Needs approval" : "All clear"} subColor={pending.length > 0 ? "text-amber-500" : "text-green-500"} />
          <StatCard label="Active Tasks" value={teamTasks.filter(t => t.status === 'in_progress').length} icon="⚡" />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <Card className="p-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Member Status</h3>
            {teamMembers.map(u => {
              const hrs = timeLogs.filter(tl => tl.userId === u.id).reduce((s, l) => s + l.hours, 0);
              const myTasks = tasks.filter(t => t.assignees.includes(u.id));
              return (
                <div key={u.id} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                  <Avatar name={u.name} size="md" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{u.name}</div>
                    <div className="text-xs text-gray-400">{u.dept} · {myTasks.filter(t => t.status !== 'done').length} active tasks</div>
                  </div>
                  <div className="text-right"><div className="text-sm font-medium text-gray-700">{hrs.toFixed(0)}h</div><div className="text-xs text-gray-400">this month</div></div>
                </div>
              );
            })}
          </Card>
          <Card className="p-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Pending Approvals</h3>
            {pending.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No pending requests</p>}
            {pending.map(req => {
              const u = users.find(u => u.id === req.userId);
              return (
                <div key={req.id} className="flex items-center gap-2 py-2.5 border-b border-gray-100 last:border-0">
                  <Avatar name={u?.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-700">{u?.name}</div>
                    <div className="text-xs text-gray-400">{req.fromDate} → {req.toDate} · {LEAVE_TYPES[req.type]}</div>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="success" onClick={() => dispatch({ type: 'UPDATE_LEAVE', payload: { id: req.id, status: 'approved' } })}>✓</Button>
                    <Button size="sm" variant="danger" onClick={() => dispatch({ type: 'UPDATE_LEAVE', payload: { id: req.id, status: 'rejected' } })}>✗</Button>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}
