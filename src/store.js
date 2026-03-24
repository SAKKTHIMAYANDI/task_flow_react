import { createContext, useContext, useReducer } from 'react';
import { v4 as uuidv4 } from 'uuid';

const initialState = {
  currentUser: { id: 'u1', name: 'Sam Admin', email: 'sam@company.com', role: 'super_admin', dept: 'Engineering', avatar: 'SA' },
  users: [
    { id: 'u1', name: 'Sam Admin', email: 'sam@company.com', role: 'super_admin', dept: 'Engineering', avatar: 'SA', status: 'active', teamLeadId: null, createdAt: '2024-01-01' },
    { id: 'u2', name: 'Arjun Kumar', email: 'arjun@company.com', role: 'team_lead', dept: 'Engineering', avatar: 'AK', status: 'active', teamLeadId: 'u1', createdAt: '2024-01-15' },
    { id: 'u3', name: 'Sara Reyes', email: 'sara@company.com', role: 'team_lead', dept: 'Design', avatar: 'SR', status: 'active', teamLeadId: 'u1', createdAt: '2024-02-01' },
    { id: 'u4', name: 'Maya Johnson', email: 'maya@company.com', role: 'user', dept: 'QA', avatar: 'MJ', status: 'active', teamLeadId: 'u2', createdAt: '2024-03-01' },
    { id: 'u5', name: 'Riya Lal', email: 'riya@company.com', role: 'user', dept: 'Product', avatar: 'RL', status: 'active', teamLeadId: 'u3', createdAt: '2024-03-10' },
    { id: 'u6', name: 'Pedro Torres', email: 'pedro@company.com', role: 'user', dept: 'Engineering', avatar: 'PT', status: 'active', teamLeadId: 'u2', createdAt: '2024-04-01' },
    { id: 'u7', name: 'Neha Kapoor', email: 'neha@company.com', role: 'user', dept: 'Engineering', avatar: 'NK', status: 'pending', teamLeadId: 'u2', createdAt: '2024-05-01' },
  ],
  boards: [
    { id: 'b1', name: 'Product Sprint Q1 2026', description: 'Main engineering sprint board', createdBy: 'u1', color: '#3B82F6' },
    { id: 'b2', name: 'Design System', description: 'UI/UX design tasks', createdBy: 'u3', color: '#7C3AED' },
    { id: 'b3', name: 'Infrastructure', description: 'DevOps and infra tasks', createdBy: 'u1', color: '#059669' },
  ],
  tasks: [
    { id: 't1', title: 'Fix payment gateway timeout bug', description: 'Critical bug affecting checkout flow', boardId: 'b1', status: 'in_progress', priority: 'critical', assignees: ['u2'], dueDate: '2026-04-02', createdBy: 'u1', tags: ['Bug'], billable: true, timeLogged: 4.5, subtasks: [{ id: 'st1', title: 'Reproduce issue', done: true }, { id: 'st2', title: 'Find root cause', done: true }, { id: 'st3', title: 'Deploy fix', done: false }], comments: [{ id: 'c1', userId: 'u2', text: 'Found the issue in payment service', createdAt: '2026-03-22T10:00:00Z' }], dependsOn: [], createdAt: '2026-03-01' },
    { id: 't2', title: 'Redesign login & auth flow', description: 'Full redesign based on new design system', boardId: 'b1', status: 'in_progress', priority: 'high', assignees: ['u3', 'u2'], dueDate: '2026-04-15', createdBy: 'u1', tags: ['Design', 'Dev'], billable: true, timeLogged: 8.5, subtasks: [{ id: 'st4', title: 'Wireframes approved', done: true }, { id: 'st5', title: 'Hi-fi mockups', done: true }, { id: 'st6', title: 'Frontend HTML/CSS', done: true }, { id: 'st7', title: 'Connect auth API', done: false }, { id: 'st8', title: 'Write integration tests', done: false }], comments: [], dependsOn: [], createdAt: '2026-03-05' },
    { id: 't3', title: 'REST API for notifications', description: 'Build notification endpoints', boardId: 'b1', status: 'in_progress', priority: 'medium', assignees: ['u3'], dueDate: '2026-04-20', createdBy: 'u2', tags: ['API'], billable: true, timeLogged: 4.0, subtasks: [], comments: [], dependsOn: ['t1'], createdAt: '2026-03-10' },
    { id: 't4', title: 'Dashboard analytics module', description: 'Build analytics dashboard', boardId: 'b1', status: 'review', priority: 'high', assignees: ['u2', 'u4'], dueDate: '2026-04-05', createdBy: 'u1', tags: ['Dev'], billable: true, timeLogged: 12, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-03-08' },
    { id: 't5', title: 'User profile settings page', description: 'Profile management UI', boardId: 'b1', status: 'review', priority: 'medium', assignees: ['u3'], dueDate: '2026-04-05', createdBy: 'u2', tags: ['Design'], billable: false, timeLogged: 6, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-03-12' },
    { id: 't6', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions pipeline', boardId: 'b3', status: 'todo', priority: 'high', assignees: ['u2'], dueDate: '2026-04-10', createdBy: 'u1', tags: ['Infrastructure'], billable: false, timeLogged: 0, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-03-15' },
    { id: 't7', title: 'Write unit tests for auth module', description: 'Achieve 80% test coverage', boardId: 'b1', status: 'todo', priority: 'medium', assignees: ['u4'], dueDate: '2026-04-14', createdBy: 'u2', tags: ['Dev'], billable: false, timeLogged: 0, subtasks: [], comments: [], dependsOn: ['t2'], createdAt: '2026-03-18' },
    { id: 't8', title: 'Set up PostgreSQL schema', description: 'Database schema setup', boardId: 'b3', status: 'done', priority: 'high', assignees: ['u2'], dueDate: '2026-03-15', createdBy: 'u1', tags: ['Infrastructure'], billable: true, timeLogged: 5, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-02-20' },
    { id: 't9', title: 'JWT authentication implementation', description: 'Implement JWT auth', boardId: 'b1', status: 'done', priority: 'high', assignees: ['u4'], dueDate: '2026-03-20', createdBy: 'u2', tags: ['API'], billable: true, timeLogged: 6.5, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-02-25' },
    { id: 't10', title: 'Design onboarding email sequence', description: 'Create email templates', boardId: 'b2', status: 'todo', priority: 'low', assignees: ['u3', 'u2'], dueDate: '2026-04-20', createdBy: 'u3', tags: ['Design'], billable: false, timeLogged: 0, subtasks: [], comments: [], dependsOn: [], createdAt: '2026-03-20' },
  ],
  timeLogs: [
    { id: 'tl1', taskId: 't1', userId: 'u2', startedAt: '2026-03-23T09:00:00Z', endedAt: '2026-03-23T12:30:00Z', hours: 3.5, billable: true, isManual: false, description: 'Debugging payment service' },
    { id: 'tl2', taskId: 't2', userId: 'u3', startedAt: '2026-03-23T10:00:00Z', endedAt: '2026-03-23T13:30:00Z', hours: 3.5, billable: true, isManual: false, description: 'Working on mockups' },
    { id: 'tl3', taskId: 't4', userId: 'u2', startedAt: '2026-03-22T09:00:00Z', endedAt: '2026-03-22T14:00:00Z', hours: 5.0, billable: true, isManual: false, description: 'Analytics module dev' },
    { id: 'tl4', taskId: 't9', userId: 'u4', startedAt: '2026-03-21T10:00:00Z', endedAt: '2026-03-21T16:30:00Z', hours: 6.5, billable: true, isManual: false, description: 'JWT implementation' },
  ],
  activeTimer: null,
  leaveRequests: [
    { id: 'lr1', userId: 'u2', type: 'casual', fromDate: '2026-03-25', toDate: '2026-03-26', days: 2, reason: 'Personal work', status: 'pending', appliedAt: '2026-03-20', approvedBy: null },
    { id: 'lr2', userId: 'u3', type: 'sick', fromDate: '2026-03-27', toDate: '2026-03-27', days: 1, reason: 'Feeling unwell', status: 'pending', appliedAt: '2026-03-22', approvedBy: null },
    { id: 'lr3', userId: 'u5', type: 'paid', fromDate: '2026-04-01', toDate: '2026-04-05', days: 5, reason: 'Family vacation', status: 'pending', appliedAt: '2026-03-21', approvedBy: null },
    { id: 'lr4', userId: 'u4', type: 'casual', fromDate: '2026-03-20', toDate: '2026-03-21', days: 2, reason: 'Doctor appointment', status: 'approved', appliedAt: '2026-03-18', approvedBy: 'u1' },
    { id: 'lr5', userId: 'u6', type: 'sick', fromDate: '2026-03-15', toDate: '2026-03-16', days: 2, reason: 'Flu', status: 'rejected', appliedAt: '2026-03-14', approvedBy: 'u1' },
  ],
  leaveAllocations: [
    { userId: 'u2', year: 2026, casual: 12, sick: 6, paid: 18, casualUsed: 3, sickUsed: 0, paidUsed: 6, carryForward: 5 },
    { userId: 'u3', year: 2026, casual: 10, sick: 6, paid: 15, casualUsed: 2, sickUsed: 1, paidUsed: 4, carryForward: 3 },
    { userId: 'u4', year: 2026, casual: 10, sick: 6, paid: 15, casualUsed: 4, sickUsed: 2, paidUsed: 3, carryForward: 0 },
    { userId: 'u5', year: 2026, casual: 10, sick: 6, paid: 15, casualUsed: 0, sickUsed: 0, paidUsed: 0, carryForward: 8 },
    { userId: 'u6', year: 2026, casual: 10, sick: 6, paid: 15, casualUsed: 5, sickUsed: 4, paidUsed: 8, carryForward: 0 },
    { userId: 'u7', year: 2026, casual: 8, sick: 6, paid: 15, casualUsed: 1, sickUsed: 0, paidUsed: 2, carryForward: 0 },
  ],
  notifications: [
    { id: 'n1', userId: 'u2', type: 'task_assigned', title: 'New task assigned', body: 'Set up CI/CD pipeline by Sam Admin', read: false, createdAt: '2026-03-23T10:00:00Z' },
    { id: 'n2', userId: 'u2', type: 'task_overdue', title: 'Task overdue', body: 'Fix payment gateway bug was due Apr 2', read: false, createdAt: '2026-03-23T09:00:00Z' },
    { id: 'n3', userId: 'u2', type: 'comment', title: 'Mentioned in comment', body: 'Sara: @Arjun please start frontend integration', read: false, createdAt: '2026-03-23T08:00:00Z' },
    { id: 'n4', userId: 'u2', type: 'leave_approved', title: 'Leave approved', body: 'Mar 25–26 Casual Leave approved', read: true, createdAt: '2026-03-22T14:00:00Z' },
  ],
  auditLogs: [
    { id: 'al1', actorId: 'u2', action: 'task_moved', entity: 'Task', entityId: 't2', detail: 'Moved "Redesign login flow" In Progress → In Review', ip: '192.168.1.4', createdAt: '2026-03-23T11:42:00Z', category: 'task' },
    { id: 'al2', actorId: 'u1', action: 'leave_approved', entity: 'Leave', entityId: 'lr4', detail: 'Approved leave for Maya Johnson (Mar 20–21)', ip: '192.168.1.2', createdAt: '2026-03-23T10:15:00Z', category: 'leave' },
    { id: 'al3', actorId: 'u1', action: 'user_invited', entity: 'User', entityId: 'u7', detail: 'Invited Neha Kapoor as User in Engineering', ip: '192.168.1.2', createdAt: '2026-03-23T09:58:00Z', category: 'user' },
    { id: 'al4', actorId: 'u3', action: 'time_logged', entity: 'TimeLog', entityId: 'tl2', detail: 'Logged 3.5h on REST API for notifications (manual)', ip: '192.168.1.6', createdAt: '2026-03-23T09:30:00Z', category: 'time' },
    { id: 'al5', actorId: 'u2', action: 'task_created', entity: 'Task', entityId: 't3', detail: 'Created task "REST API for notifications"', ip: '192.168.1.4', createdAt: '2026-03-22T16:10:00Z', category: 'task' },
    { id: 'al6', actorId: 'u1', action: 'role_changed', entity: 'User', entityId: 'u6', detail: 'Changed role Pedro Torres: User → Team Lead', ip: '192.168.1.2', createdAt: '2026-03-22T14:45:00Z', category: 'user' },
  ],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };

    case 'ADD_USER':
      return { ...state, users: [...state.users, { ...action.payload, id: uuidv4(), status: 'pending', createdAt: new Date().toISOString() }] };

    case 'UPDATE_USER':
      return { ...state, users: state.users.map(u => u.id === action.payload.id ? { ...u, ...action.payload } : u) };

    case 'DELETE_USER':
      return { ...state, users: state.users.map(u => u.id === action.payload ? { ...u, status: 'inactive' } : u) };

    case 'ADD_BOARD':
      return { ...state, boards: [...state.boards, { ...action.payload, id: uuidv4(), createdBy: state.currentUser.id }] };

    case 'UPDATE_BOARD':
      return { ...state, boards: state.boards.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b) };

    case 'DELETE_BOARD':
      return { ...state, boards: state.boards.filter(b => b.id !== action.payload), tasks: state.tasks.filter(t => t.boardId !== action.payload) };

    case 'ADD_TASK': {
      const task = { ...action.payload, id: uuidv4(), createdAt: new Date().toISOString(), timeLogged: 0, subtasks: action.payload.subtasks || [], comments: [], dependsOn: action.payload.dependsOn || [] };
      const notifs = (action.payload.assignees || []).map(uid => ({ id: uuidv4(), userId: uid, type: 'task_assigned', title: 'New task assigned', body: `"${action.payload.title}" assigned by ${state.currentUser.name}`, read: false, createdAt: new Date().toISOString() }));
      return { ...state, tasks: [...state.tasks, task], notifications: [...state.notifications, ...notifs], auditLogs: [{ id: uuidv4(), actorId: state.currentUser.id, action: 'task_created', entity: 'Task', entityId: task.id, detail: `Created task "${task.title}"`, ip: '127.0.0.1', createdAt: new Date().toISOString(), category: 'task' }, ...state.auditLogs] };
    }

    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t) };

    case 'MOVE_TASK': {
      const task = state.tasks.find(t => t.id === action.payload.taskId);
      const log = { id: uuidv4(), actorId: state.currentUser.id, action: 'task_moved', entity: 'Task', entityId: action.payload.taskId, detail: `Moved "${task?.title}" to ${action.payload.status}`, ip: '127.0.0.1', createdAt: new Date().toISOString(), category: 'task' };
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.taskId ? { ...t, status: action.payload.status } : t), auditLogs: [log, ...state.auditLogs] };
    }

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };

    case 'ADD_SUBTASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.taskId ? { ...t, subtasks: [...t.subtasks, { id: uuidv4(), title: action.payload.title, done: false }] } : t) };

    case 'TOGGLE_SUBTASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.taskId ? { ...t, subtasks: t.subtasks.map(st => st.id === action.payload.subtaskId ? { ...st, done: !st.done } : st) } : t) };

    case 'ADD_COMMENT':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.taskId ? { ...t, comments: [...t.comments, { id: uuidv4(), userId: state.currentUser.id, text: action.payload.text, createdAt: new Date().toISOString() }] } : t) };

    case 'START_TIMER':
      return { ...state, activeTimer: { taskId: action.payload.taskId, startedAt: new Date().toISOString() } };

    case 'STOP_TIMER': {
      if (!state.activeTimer) return state;
      const elapsed = (Date.now() - new Date(state.activeTimer.startedAt).getTime()) / 3600000;
      const hours = Math.round(elapsed * 100) / 100;
      const log = { id: uuidv4(), taskId: state.activeTimer.taskId, userId: state.currentUser.id, startedAt: state.activeTimer.startedAt, endedAt: new Date().toISOString(), hours, billable: action.payload?.billable ?? true, isManual: false, description: action.payload?.description || '' };
      return { ...state, activeTimer: null, timeLogs: [...state.timeLogs, log], tasks: state.tasks.map(t => t.id === state.activeTimer.taskId ? { ...t, timeLogged: (t.timeLogged || 0) + hours } : t) };
    }

    case 'ADD_TIME_LOG': {
      const log = { ...action.payload, id: uuidv4(), userId: state.currentUser.id, isManual: true };
      return { ...state, timeLogs: [...state.timeLogs, log], tasks: state.tasks.map(t => t.id === log.taskId ? { ...t, timeLogged: (t.timeLogged || 0) + log.hours } : t) };
    }

    case 'DELETE_TIME_LOG':
      return { ...state, timeLogs: state.timeLogs.filter(tl => tl.id !== action.payload) };

    case 'APPLY_LEAVE': {
      const req = { ...action.payload, id: uuidv4(), userId: state.currentUser.id, status: 'pending', appliedAt: new Date().toISOString(), approvedBy: null };
      const notif = { id: uuidv4(), userId: 'u1', type: 'leave_request', title: 'New leave request', body: `${state.currentUser.name} applied for ${req.type} leave`, read: false, createdAt: new Date().toISOString() };
      return { ...state, leaveRequests: [...state.leaveRequests, req], notifications: [...state.notifications, notif] };
    }

    case 'UPDATE_LEAVE': {
      const req = state.leaveRequests.find(l => l.id === action.payload.id);
      const notif = { id: uuidv4(), userId: req.userId, type: action.payload.status === 'approved' ? 'leave_approved' : 'leave_rejected', title: action.payload.status === 'approved' ? 'Leave approved' : 'Leave rejected', body: `Your ${req.type} leave (${req.fromDate} to ${req.toDate}) was ${action.payload.status}`, read: false, createdAt: new Date().toISOString() };
      const log = { id: uuidv4(), actorId: state.currentUser.id, action: `leave_${action.payload.status}`, entity: 'Leave', entityId: req.id, detail: `${action.payload.status === 'approved' ? 'Approved' : 'Rejected'} leave for user ${req.userId}`, ip: '127.0.0.1', createdAt: new Date().toISOString(), category: 'leave' };
      return { ...state, leaveRequests: state.leaveRequests.map(l => l.id === action.payload.id ? { ...l, status: action.payload.status, approvedBy: state.currentUser.id } : l), notifications: [...state.notifications, notif], auditLogs: [log, ...state.auditLogs] };
    }

    case 'UPDATE_LEAVE_ALLOCATION':
      return { ...state, leaveAllocations: state.leaveAllocations.map(la => la.userId === action.payload.userId ? { ...la, ...action.payload } : la) };

    case 'MARK_NOTIFICATION_READ':
      return { ...state, notifications: state.notifications.map(n => n.id === action.payload ? { ...n, read: true } : n) };

    case 'MARK_ALL_READ':
      return { ...state, notifications: state.notifications.map(n => n.userId === state.currentUser.id ? { ...n, read: true } : n) };

    default:
      return state;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

export const ROLES = { super_admin: 'Super Admin', team_lead: 'Team Lead', user: 'User' };
export const STATUSES = { todo: 'To Do', in_progress: 'In Progress', review: 'In Review', done: 'Done' };
export const PRIORITIES = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
export const LEAVE_TYPES = { casual: 'Casual Leave', sick: 'Sick Leave', paid: 'Paid Leave' };
