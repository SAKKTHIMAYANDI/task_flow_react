import { useStore, ROLES } from './store';

export function Avatar({ name, size = 'md', color }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '??';
  const colors = ['bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700', 'bg-green-100 text-green-700', 'bg-red-100 text-red-700', 'bg-amber-100 text-amber-700', 'bg-teal-100 text-teal-700'];
  const idx = name ? name.charCodeAt(0) % colors.length : 0;
  const cls = color || colors[idx];
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-7 h-7 text-xs', md: 'w-8 h-8 text-xs', lg: 'w-10 h-10 text-sm', xl: 'w-12 h-12 text-base' };
  return <div className={`${sizes[size]} ${cls} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}>{initials}</div>;
}

export function Badge({ type, children }) {
  const styles = {
    super_admin: 'bg-purple-100 text-purple-700', team_lead: 'bg-blue-100 text-blue-700', user: 'bg-green-100 text-green-700',
    critical: 'bg-red-100 text-red-700', high: 'bg-amber-100 text-amber-700', medium: 'bg-blue-100 text-blue-700', low: 'bg-gray-100 text-gray-600',
    todo: 'bg-gray-100 text-gray-600', in_progress: 'bg-blue-100 text-blue-700', review: 'bg-amber-100 text-amber-700', done: 'bg-green-100 text-green-700',
    pending: 'bg-amber-100 text-amber-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700',
    casual: 'bg-purple-100 text-purple-700', sick: 'bg-red-100 text-red-700', paid: 'bg-green-100 text-green-700',
    active: 'bg-green-100 text-green-700', inactive: 'bg-gray-100 text-gray-500',
    task: 'bg-blue-100 text-blue-700', leave: 'bg-green-100 text-green-700', time: 'bg-amber-100 text-amber-700', system: 'bg-gray-100 text-gray-600',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[type] || 'bg-gray-100 text-gray-600'}`}>{children}</span>;
}

export function Button({ children, variant = 'default', size = 'md', onClick, disabled, className = '', type = 'button' }) {
  const variants = {
    primary: 'bg-blue-700 text-white hover:bg-blue-800 border-transparent',
    default: 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200',
    ghost: 'bg-transparent text-gray-500 hover:bg-gray-100 border-transparent',
    success: 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200',
  };
  const sizes = { sm: 'px-2.5 py-1.5 text-xs', md: 'px-3.5 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}>
      {children}
    </button>
  );
}

export function Input({ label, type = 'text', value, onChange, placeholder, required, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-gray-500 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
    </div>
  );
}

export function Select({ label, value, onChange, options, required, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-gray-500 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>}
      <select value={value} onChange={onChange} required={required}
        className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function Textarea({ label, value, onChange, placeholder, rows = 3, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>}
      <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div className={`relative w-full ${sizes[size]} bg-white rounded-xl border border-gray-200 shadow-xl`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Card({ children, className = '', onClick }) {
  return <div onClick={onClick} className={`bg-white rounded-xl border border-gray-200 ${onClick ? 'cursor-pointer hover:border-gray-300 transition-colors' : ''} ${className}`}>{children}</div>;
}

export function StatCard({ label, value, sub, subColor = 'text-gray-400', icon }) {
  return (
    <Card className="p-4">
      <div className="text-xl mb-1">{icon}</div>
      <div className="text-2xl font-semibold text-gray-900">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      {sub && <div className={`text-xs mt-1 ${subColor}`}>{sub}</div>}
    </Card>
  );
}

export function ProgressBar({ value, max, color = 'bg-blue-500', height = 'h-1.5' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={`w-full bg-gray-100 rounded-full ${height} overflow-hidden`}>
      <div className={`${height} ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <div className={`w-9 h-5 rounded-full relative transition-colors ${checked ? 'bg-green-500' : 'bg-gray-300'}`} onClick={() => onChange(!checked)}>
        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </div>
      {label && <span className="text-sm text-gray-600">{label}</span>}
    </label>
  );
}

export function Sidebar({ currentPage, onNavigate }) {
  const { state, dispatch } = useStore();
  const { currentUser, notifications } = state;
  const unread = notifications.filter(n => n.userId === currentUser.id && !n.read).length;
  const pendingLeaves = state.leaveRequests.filter(l => l.status === 'pending').length;

  const isSuperAdmin = currentUser.role === 'super_admin';
  const isTeamLead = currentUser.role === 'team_lead' || isSuperAdmin;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'boards', label: 'Boards', icon: '📋' },
    { id: 'tasks', label: 'All Tasks', icon: '✅' },
    { id: 'timer', label: 'Time Tracker', icon: '⏱' },
  ];
  const teamItems = [
    ...(isSuperAdmin ? [{ id: 'users', label: 'Users', icon: '👥' }] : []),
    ...(isTeamLead ? [{ id: 'team', label: 'My Team', icon: '🏷' }] : []),
    { id: 'leaves', label: 'Leaves', icon: '🌴', badge: pendingLeaves > 0 && isTeamLead ? pendingLeaves : null },
    ...(isSuperAdmin ? [{ id: 'leave-allocation', label: 'Leave Quotas', icon: '📅' }] : []),
  ];
  const reportItems = [
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', badge: unread > 0 ? unread : null },
    ...(isSuperAdmin ? [{ id: 'audit', label: 'Audit Log', icon: '📑' }] : []),
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  const users = [
    { id: 'u1', label: 'Sam Admin (Super Admin)', value: 'u1' },
    { id: 'u2', label: 'Arjun Kumar (Team Lead)', value: 'u2' },
    { id: 'u3', label: 'Sara Reyes (Team Lead)', value: 'u3' },
    { id: 'u4', label: 'Maya Johnson (User)', value: 'u4' },
  ];

  const NavItem = ({ item }) => (
    <button onClick={() => onNavigate(item.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${currentPage === item.id ? 'bg-blue-500/20 text-blue-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
      <span className="text-sm w-4 text-center">{item.icon}</span>
      <span className="flex-1 text-left">{item.label}</span>
      {item.badge && <span className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full leading-none">{item.badge}</span>}
    </button>
  );

  return (
    <div className="w-52 bg-slate-900 flex flex-col flex-shrink-0 h-screen">
      <div className="px-4 py-5 border-b border-white/10">
        <div className="text-white font-bold text-lg">TaskFlow</div>
        <div className="text-slate-400 text-xs mt-0.5">Workspace</div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        <div>
          <div className="px-3 py-1 text-xs text-slate-500 font-medium uppercase tracking-wider">Main</div>
          {navItems.map(i => <NavItem key={i.id} item={i} />)}
        </div>
        <div>
          <div className="px-3 py-1 text-xs text-slate-500 font-medium uppercase tracking-wider">Team</div>
          {teamItems.map(i => <NavItem key={i.id} item={i} />)}
        </div>
        <div>
          <div className="px-3 py-1 text-xs text-slate-500 font-medium uppercase tracking-wider">Reports</div>
          {reportItems.map(i => <NavItem key={i.id} item={i} />)}
        </div>
      </div>
      <div className="px-3 py-3 border-t border-white/10">
        <div className="text-xs text-slate-500 mb-1.5">Switch view as:</div>
        <select value={currentUser.id} onChange={e => { const u = state.users.find(u => u.id === e.target.value); if (u) dispatch({ type: 'SET_USER', payload: u }); onNavigate('dashboard'); }}
          className="w-full bg-slate-800 text-slate-300 text-xs rounded px-2 py-1 border border-slate-700 focus:outline-none mb-2">
          {users.map(u => <option key={u.id} value={u.value}>{u.label}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <Avatar name={currentUser.name} size="sm" />
          <div className="min-w-0">
            <div className="text-sm text-slate-200 font-medium truncate">{currentUser.name}</div>
            <div className="text-xs text-slate-500">{ROLES[currentUser.role]}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TopBar({ title, subtitle, children }) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-base font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="font-medium text-gray-700 mb-1">{title}</h3>
      <p className="text-sm text-gray-400 mb-4">{desc}</p>
      {action}
    </div>
  );
}
