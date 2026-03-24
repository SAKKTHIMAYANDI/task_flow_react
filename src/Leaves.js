import { useState } from 'react';
import { useStore, LEAVE_TYPES } from './store';
import { Avatar, Badge, Button, Modal, Input, Select, Textarea, Card, ProgressBar, TopBar } from './components';

export default function Leaves() {
  const { state, dispatch } = useStore();
  const { leaveRequests, leaveAllocations, users, currentUser } = state;
  const [tab, setTab] = useState('all');
  const [showApply, setShowApply] = useState(false);
  const [form, setForm] = useState({ type: 'casual', fromDate: '', toDate: '', reason: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const isSA = currentUser.role === 'super_admin';
  const isTL = currentUser.role === 'team_lead' || isSA;

  const myAlloc = leaveAllocations.find(a => a.userId === currentUser.id) || { casual: 10, sick: 6, paid: 15, casualUsed: 0, sickUsed: 0, paidUsed: 0, carryForward: 0 };

  const allReqs = isTL ? leaveRequests : leaveRequests.filter(r => r.userId === currentUser.id);
  const filtered = tab === 'all' ? allReqs : tab === 'mine' ? leaveRequests.filter(r => r.userId === currentUser.id) : allReqs.filter(r => r.status === tab);

  const getDays = (from, to) => {
    if (!from || !to) return 0;
    const d = Math.ceil((new Date(to) - new Date(from)) / 86400000) + 1;
    return Math.max(1, d);
  };

  const applyLeave = (e) => {
    e.preventDefault();
    const days = getDays(form.fromDate, form.toDate);
    dispatch({ type: 'APPLY_LEAVE', payload: { ...form, days } });
    setForm({ type: 'casual', fromDate: '', toDate: '', reason: '' });
    setShowApply(false);
  };

  const allocColors = { casual: 'bg-purple-500', sick: 'bg-red-500', paid: 'bg-green-500' };
  const tabs = ['all', 'pending', 'approved', 'rejected', 'mine'];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <TopBar title="Leave Management" subtitle={`${leaveRequests.filter(l => l.status === 'pending').length} requests pending`}>
        <Button onClick={() => setShowApply(true)} variant="primary">+ Apply for Leave</Button>
      </TopBar>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-5">
        {/* Balance cards */}
        <div className="grid grid-cols-3 gap-4">
          {[['casual', 'Casual Leave', '🌴'], ['sick', 'Sick Leave', '🤒'], ['paid', 'Paid Leave', '💵']].map(([key, label, icon]) => {
            const quota = myAlloc[key] || 0;
            const used = myAlloc[`${key}Used`] || 0;
            const rem = quota - used;
            return (
              <Card key={key} className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{icon}</span>
                  <span className="text-sm font-semibold text-gray-800">{label}</span>
                </div>
                <ProgressBar value={used} max={quota} color={allocColors[key]} height="h-2" />
                <div className="flex justify-between text-xs text-gray-500 mt-1.5">
                  <span>{rem} remaining</span>
                  <span>{quota} total</span>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 bg-white rounded-t-lg px-4 pt-3">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm capitalize border-b-2 -mb-px transition-colors ${tab === t ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t} {t === 'pending' && leaveRequests.filter(r => r.status === 'pending').length > 0 && <span className="ml-1 bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">{leaveRequests.filter(r => r.status === 'pending').length}</span>}
            </button>
          ))}
        </div>

        {/* Table */}
        <Card>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Employee</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">From</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">To</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Days</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Reason</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(req => {
                const u = users.find(u => u.id === req.userId);
                const approver = users.find(u => u.id === req.approvedBy);
                return (
                  <tr key={req.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar name={u?.name} size="sm" /><div><div className="font-medium text-gray-800">{u?.name}</div><div className="text-xs text-gray-400">{u?.dept}</div></div></div></td>
                    <td className="px-4 py-3"><Badge type={req.type}>{LEAVE_TYPES[req.type]}</Badge></td>
                    <td className="px-4 py-3 text-gray-600">{req.fromDate}</td>
                    <td className="px-4 py-3 text-gray-600">{req.toDate}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{req.days}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{req.reason}</td>
                    <td className="px-4 py-3">
                      <div><Badge type={req.status}>{req.status}</Badge>
                        {req.approvedBy && <div className="text-xs text-gray-400 mt-0.5">by {approver?.name}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {req.status === 'pending' && isTL && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="success" onClick={() => dispatch({ type: 'UPDATE_LEAVE', payload: { id: req.id, status: 'approved' } })}>✓</Button>
                          <Button size="sm" variant="danger" onClick={() => dispatch({ type: 'UPDATE_LEAVE', payload: { id: req.id, status: 'rejected' } })}>✗</Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No leave requests found</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal isOpen={showApply} onClose={() => setShowApply(false)} title="Apply for Leave">
        <form onSubmit={applyLeave} className="space-y-4">
          <Select label="Leave Type" value={form.type} onChange={e => set('type', e.target.value)} options={Object.keys(LEAVE_TYPES).map(k => ({ value: k, label: LEAVE_TYPES[k] }))} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="From Date" type="date" value={form.fromDate} onChange={e => set('fromDate', e.target.value)} required />
            <Input label="To Date" type="date" value={form.toDate} onChange={e => set('toDate', e.target.value)} required />
          </div>
          {form.fromDate && form.toDate && <div className="text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-lg">{getDays(form.fromDate, form.toDate)} working day(s) requested</div>}
          <Textarea label="Reason" value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="Brief reason for leave..." required rows={3} />
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
            <Button onClick={() => setShowApply(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
