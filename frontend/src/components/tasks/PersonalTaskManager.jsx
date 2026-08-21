import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { isStaffMatching, getCleanStaffName } from './JiraBoard';
import { analyzeTaskComplexity } from '../../utils/aiTaskAnalyzer';
import { saveToNotificationHistory } from './NotificationHistoryModal';

export const PersonalTaskManager = () => {
  const { user } = useAuth();
  const isHodUser = user?.role === 'HOD' || user?.username === 'hod' || (user?.full_name || '').toLowerCase().includes('stanly');
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState(isHodUser ? 'my_tasks' : 'assigned_to_me');
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    setFilter(isHodUser ? 'my_tasks' : 'assigned_to_me');
  }, [user, isHodUser]);

  const syncChannelRef = React.useRef(null);

  const syncFromLocalStorage = () => {
    try {
      const local = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
      if (local && Array.isArray(local) && local.length > 0) {
        setTasks(local);
      }
    } catch (e) {}
  };

  const loadTasks = async () => {
    try {
      const res = await api.get('/tasks/');
      const dbTasks = res.data || [];
      const localJiraTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');

      // Filter out any recently deleted tasks (< 8 seconds) so background polling NEVER resurrects them
      const recentlyDeleted = JSON.parse(localStorage.getItem('cse_recently_deleted_tasks') || '{}');
      const now = Date.now();
      const validDeletedKeys = new Set();
      Object.entries(recentlyDeleted).forEach(([k, timestamp]) => {
        if (now - timestamp < 8000) {
          validDeletedKeys.add(k.toLowerCase());
        }
      });

      // 1. Build map from DB tasks (authoritative ground truth for all assigned tasks)
      const map = new Map();
      dbTasks.forEach(t => {
        if (t && t.title) {
          const key = (t.id || `${t.title}_${t.assigned_to_id}`).toLowerCase();
          const titleAssigneeKey = `${(t.title || '').trim().toLowerCase()}_${(t.assigned_to_id || '').trim().toLowerCase()}`;

          // Skip if recently deleted
          if (validDeletedKeys.has(t.id?.toLowerCase()) || validDeletedKeys.has(titleAssigneeKey) || validDeletedKeys.has((t.title || '').trim().toLowerCase())) {
            return;
          }

          const localMatch = localJiraTasks.find(l => 
            l && (l.id === t.id || `${(l.title || '').trim().toLowerCase()}_${(l.assigned_to_id || '').trim().toLowerCase()}` === titleAssigneeKey)
          );

          if (localMatch && localMatch._updated_locally_at && (Date.now() - localMatch._updated_locally_at < 4000)) {
            map.set(key, {
              ...t,
              status: localMatch.status,
              is_completed: localMatch.is_completed,
              completed_at: localMatch.completed_at || t.completed_at,
              _updated_locally_at: localMatch._updated_locally_at
            });
          } else {
            map.set(key, t);
          }
        }
      });

      // 2. Add local personal tasks (Self) and any recent in-flight assigned tasks (< 15s)
      localJiraTasks.forEach(l => {
        if (l && l.title) {
          const isPersonal = l.isPersonal === true || (l.assigned_to_id || '').toLowerCase() === 'self';
          const key = (l.id || `${l.title}_${l.assigned_to_id}`).toLowerCase();
          const titleAssigneeKey = `${(l.title || '').trim().toLowerCase()}_${(l.assigned_to_id || '').trim().toLowerCase()}`;

          // Skip if recently deleted
          if (validDeletedKeys.has(l.id?.toLowerCase()) || validDeletedKeys.has(titleAssigneeKey) || validDeletedKeys.has((l.title || '').trim().toLowerCase())) {
            return;
          }

          if (isPersonal) {
            map.set(`personal_${key}`, l);
          } else {
            const existsInDb = Array.from(map.values()).some(d => 
              (d.id === l.id) || 
              (`${(d.title || '').trim().toLowerCase()}_${(d.assigned_to_id || '').trim().toLowerCase()}` === titleAssigneeKey)
            );
            if (!existsInDb) {
              const created = l._created_at || (typeof l.id === 'string' && /^\d+$/.test(l.id) ? parseInt(l.id, 10) : 0);
              if (created && (Date.now() - created < 15000)) {
                map.set(key, l);
              }
            }
          }
        }
      });

      const combined = Array.from(map.values());
      setTasks(combined);
      localStorage.setItem('cse_department_jira_tasks', JSON.stringify(combined));
    } catch (err) {
      const localJiraTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
      setTasks(localJiraTasks);
    }
  };

  useEffect(() => {
    syncFromLocalStorage();
    loadTasks();

    const handleStorageChange = (e) => {
      if (!e || !e.key || e.key === 'cse_department_jira_tasks' || e.key === 'cse_staff_notifications') {
        syncFromLocalStorage();
      }
    };

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('cse_task_live_sync');
      syncChannelRef.current = ch;

      ch.onmessage = (event) => {
        const data = event.data;
        if (!data || !data.type) return;

        if (data.type === 'TASK_CREATED' && data.task) {
          setTasks(prev => {
            const idx = prev.findIndex(t => 
              t.id === data.task.id || 
              ((t.title || '').trim().toLowerCase() === (data.task.title || '').trim().toLowerCase() && 
               (t.assigned_to_id || '').trim().toLowerCase() === (data.task.assigned_to_id || '').trim().toLowerCase())
            );
            let updated;
            if (idx !== -1) {
              updated = [...prev];
              updated[idx] = { ...updated[idx], ...data.task };
            } else {
              updated = [data.task, ...prev];
            }
            localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
            return updated;
          });
        } else if (data.type === 'TASK_SYNC_ID') {
          setTasks(prev => {
            const updated = prev.map(t => {
              if (t.id === data.tempId || 
                  ((t.title || '').trim().toLowerCase() === (data.task?.title || data.title || '').trim().toLowerCase() && 
                   (t.assigned_to_id || '').trim().toLowerCase() === (data.task?.assigned_to_id || data.assignee || '').trim().toLowerCase())) {
                return { ...t, ...(data.task || {}), id: data.realId };
              }
              return t;
            });
            localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
            return updated;
          });
        } else if (data.type === 'TASK_STATUS_CHANGED') {
          setTasks(prev => {
            const updated = prev.map(t => {
              const isMatch = t.id === data.taskId || 
                (data.targetTitle && 
                 (t.title || '').trim().toLowerCase() === data.targetTitle.trim().toLowerCase() &&
                 (data.targetAssignee ? (t.assigned_to_id || '').trim().toLowerCase() === data.targetAssignee.trim().toLowerCase() : true));
              if (isMatch) {
                return {
                  ...t,
                  status: data.status,
                  is_completed: data.is_completed,
                  completed_at: data.timestamp || (data.status === 'Completed' ? t.completed_at : undefined),
                  _updated_locally_at: data._updated_locally_at || Date.now()
                };
              }
              return t;
            });
            localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
            return updated;
          });
        } else if (data.type === 'TASK_DELETED') {
          setTasks(prev => {
            const updated = prev.filter(t => {
              if (t.id === data.taskId) return false;
              if (data.title && data.assignee && 
                  (t.title || '').trim().toLowerCase() === data.title.trim().toLowerCase() && 
                  (t.assigned_to_id || '').trim().toLowerCase() === data.assignee.trim().toLowerCase()) {
                return false;
              }
              return true;
            });
            localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
            return updated;
          });
        }
      };
    }

    const interval = setInterval(loadTasks, 1000);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      if (syncChannelRef.current) {
        syncChannelRef.current.close();
      }
    };
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newTaskTitle = input.trim();
    const ai = analyzeTaskComplexity(newTaskTitle);
    const autoPriority = ai.label;

    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle,
      status: 'Todo',
      priority: autoPriority,
      assigned_to_id: 'Self',
      created_by: user?.username || 'self',
      isPersonal: true
    };

    const existingJiraTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
    const updatedJiraTasks = [newTask, ...existingJiraTasks];
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updatedJiraTasks));
    window.dispatchEvent(new Event('storage'));

    setTasks(prev => [newTask, ...prev]);
    setInput('');
    setFilter('my_tasks');
    setToastMsg({
      title: `AI Analysis: ${autoPriority.toUpperCase()}`,
      message: `Personal task "${newTaskTitle}" evaluated as ${autoPriority} (${ai.reason}) and added to your todo list.`,
      complexity: autoPriority,
      icon: ai.icon,
      badgeClass: ai.badgeClass
    });
    setTimeout(() => setToastMsg(null), 4000);

    try {
      const res = await api.post('/tasks/', { 
        title: newTaskTitle,
        status: 'Todo',
        priority: autoPriority,
        assigned_to_id: 'Self'
      });
      if (res.data && res.data.id) {
        setTasks(prev => prev.map(t => t.id === newTask.id ? { ...res.data, priority: autoPriority, assigned_to_id: 'Self', isPersonal: true } : t));
      }
    } catch (err) {}
  };

  const handleToggle = async (id, is_completed) => {
    const timeStr = !is_completed ? new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : undefined;
    const newStatus = !is_completed ? 'Completed' : 'Todo';

    try {
      await api.put(`/tasks/${id}`, { 
        is_completed: !is_completed,
        status: newStatus
      });
    } catch (err) {}

    const updatedTasks = tasks.map(t => t.id === id ? { 
      ...t, 
      is_completed: !is_completed, 
      status: newStatus,
      completed_at: timeStr || t.completed_at 
    } : t);

    setTasks(updatedTasks);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updatedTasks));
    window.dispatchEvent(new Event('storage'));
  };

  const handleMarkCompleted = async (taskId) => {
    const timeStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });

    const updated = tasks.map(t => t.id === taskId ? { ...t, is_completed: true, status: 'Completed', completed_at: timeStr } : t);
    setTasks(updated);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));

    try {
      await api.put(`/tasks/${taskId}`, { 
        is_completed: true,
        status: 'Completed'
      });
    } catch (err) {}

    setToastMsg(`Task marked as completed`);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleDelete = async (id) => {
    const targetTask = tasks.find(t => t.id === id);

    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));

    // Clean up local assignment notification for current staff if it exists
    const existingNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    let remainingNotifs = existingNotifs;
    if (targetTask) {
      const cleanTaskTitle = targetTask.title.trim().toLowerCase();
      remainingNotifs = existingNotifs.filter(n => {
        if (!n) return false;
        if (n.isHodAlert || n.staff === 'hod') return true;
        if (isStaffMatching(n.staff, user)) {
          const notifTitle = (n.taskTitle || n.title || '').toLowerCase();
          const notifMsg = (n.message || '').toLowerCase();
          if (notifTitle.includes(cleanTaskTitle) || notifMsg.includes(cleanTaskTitle)) {
            return false;
          }
        }
        return true;
      });
    }

    localStorage.setItem('cse_staff_notifications', JSON.stringify(remainingNotifs));
    window.dispatchEvent(new Event('storage'));

    setToastMsg(`Task deleted`);
    setTimeout(() => setToastMsg(null), 2500);

    try {
      await api.delete(`/tasks/${id}`);
    } catch (err) {}
  };

  const filteredTasks = tasks.filter(t => {
    const isDone = t.is_completed || t.status === 'Completed';
    if (filter === 'completed') {
      if (!isDone) return false;
    } else {
      if (isDone) return false; // In active tabs ("Assigned To Me", "My Tasks"), exclude completed tasks
    }

    const assignee = (t.assigned_to_id || '').toLowerCase();
    const creator = (t.created_by || '').toLowerCase();
    const uUsername = (user?.username || '').toLowerCase();

    // 1. If logged in as HOD:
    if (isHodUser) {
      if (filter === 'assigned_to_me') {
        // Tasks assigned to HOD by Principal or Dean!
        const isAssignedToHod = (assignee.includes('hod') || assignee.includes('stanly')) && 
                               (creator.includes('principal') || creator.includes('dean') || creator === 'rajesh' || creator === 'arun');
        return isAssignedToHod;
      }
      if (filter === 'my_tasks') {
        // HOD's personal todo items ONLY:
        // Exclude departmental tasks assigned to faculty staff!
        const isSelfPersonalTask = (t.isPersonal === true || assignee === 'self') && (creator === 'hod' || creator.includes('stanly') || creator === uUsername || creator === 'self');
        return isSelfPersonalTask;
      }
      // Completed tab for HOD
      const isHodCompleted = (t.isPersonal === true || assignee === 'self' || ((assignee.includes('hod') || assignee.includes('stanly')) && !t.isPersonal));
      return isHodCompleted;
    }

    // 2. If logged in as Faculty Staff member:
    if (filter === 'assigned_to_me') {
      // Department tasks assigned to this staff member by HOD
      if (assignee === 'self' || t.isPersonal) return false;
      return isStaffMatching(t.assigned_to_id, user);
    }

    if (filter === 'my_tasks') {
      // Staff member's own personal tasks (created by themselves)
      const isPersonal = (t.isPersonal === true || assignee === 'self') && (creator === uUsername || creator === 'self');
      return isPersonal;
    }

    // Completed tab for Staff:
    return isStaffMatching(t.assigned_to_id, user) || ((t.isPersonal === true || assignee === 'self') && (creator === uUsername || creator === 'self'));
  });

  return (
    <div className="card bg-white border-0 rounded-4 shadow-sm p-4">
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="alert alert-success alert-dismissible fade show rounded-3 mb-3 d-flex align-items-center gap-2 shadow-sm py-2.5 px-3 small border border-success border-opacity-25" role="alert">
          <i className="fa-solid fa-wand-magic-sparkles text-primary fs-6"></i>
          <div>
            {typeof toastMsg === 'object' ? (
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className={`badge border rounded-pill px-2 py-0.5 ${toastMsg.badgeClass || 'bg-success text-white'}`}>
                  <i className={`${toastMsg.icon || 'fa-solid fa-check'} me-1`}></i>
                  {toastMsg.title}
                </span>
                <span className="fw-semibold text-dark">{toastMsg.message}</span>
              </div>
            ) : (
              <div className="fw-semibold">{toastMsg}</div>
            )}
          </div>
          <button type="button" className="btn-close py-2 ms-auto" onClick={() => setToastMsg(null)}></button>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h4 className="fw-bold m-0" style={{ color: '#0b132b' }}>
            <i className="fa-solid fa-clipboard-list me-2 text-primary"></i> Personal Staff Task Manager
          </h4>
          <p className="text-muted small mb-0">
            {isHodUser ? 'Tasks assigned by Principal & Dean and your personal work todo list' : 'Tasks assigned by HOD and your personal work todo list'}
          </p>
        </div>
      </div>

      {/* Task Creation Form */}
      <form onSubmit={handleAdd} className="d-flex gap-2 mb-2 flex-wrap">
        <input 
          type="text" 
          className="form-control form-control-sm rounded-3 flex-grow-1 shadow-none" 
          placeholder="Enter a new personal task title..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-sm text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: '#0b132b' }}>
          <i className="fa-solid fa-plus me-1"></i> Add Personal Task
        </button>
      </form>

      {/* Real-time AI Analysis live preview while typing */}
      {input.trim() && (
        <div className="mb-3 d-flex align-items-center gap-1.5 text-nowrap" style={{ fontSize: '0.72rem' }}>
          <span className="text-muted fw-semibold">
            <i className="fa-solid fa-wand-magic-sparkles text-primary me-1"></i>AI Analysis:
          </span>
          {(() => {
            const ai = analyzeTaskComplexity(input);
            return (
              <span className={`badge border rounded-pill px-2 py-0.5 ${ai.badgeClass}`}>
                <i className={`${ai.icon} me-1`}></i>
                {ai.label} — {ai.reason}
              </span>
            );
          })()}
        </div>
      )}

      {/* Filter Pill Tabs */}
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <button 
          type="button" 
          className={`btn btn-sm rounded-pill px-3 ${filter === 'assigned_to_me' ? 'btn-primary' : 'btn-outline-secondary'}`}
          onClick={() => setFilter('assigned_to_me')}
        >
          <i className="fa-solid fa-user-tag me-1"></i> Assigned To Me
        </button>

        <button 
          type="button" 
          className={`btn btn-sm rounded-pill px-3 ${filter === 'my_tasks' ? 'btn-info text-dark fw-semibold' : 'btn-outline-secondary'}`}
          onClick={() => setFilter('my_tasks')}
        >
          <i className="fa-solid fa-user-pen me-1"></i> My Tasks
        </button>

        <button 
          type="button" 
          className={`btn btn-sm rounded-pill px-3 ${filter === 'completed' ? 'btn-success' : 'btn-outline-secondary'}`}
          onClick={() => setFilter('completed')}
        >
          Completed
        </button>
      </div>

      {/* Task List */}
      <div className="d-flex flex-column gap-2">
        {/* HOD Assignment Notice Alert Banner */}
        {filter === 'assigned_to_me' && filteredTasks.length > 0 && !isHodUser && (
          <div className="alert alert-primary bg-primary bg-opacity-10 border-primary border-opacity-25 rounded-3 p-3 mb-1 d-flex align-items-center gap-2.5 shadow-none">
            <i className="fa-solid fa-bell text-primary fs-5"></i>
            <div>
              <div className="fw-bold text-dark small">🔔 HOD Task Assignment Notice</div>
              <div className="text-secondary small">HOD has assigned a task to you. Please complete it on time.</div>
            </div>
          </div>
        )}

        {[...filteredTasks].sort((a, b) => {
          const nameA = getCleanStaffName(a.assigned_to_id || a.title || '');
          const nameB = getCleanStaffName(b.assigned_to_id || b.title || '');
          return nameA.localeCompare(nameB);
        }).map(t => {
          const isDone = t.is_completed || t.status === 'Completed';
          const isAssignedTask = !t.isPersonal && t.assigned_to_id && t.assigned_to_id !== 'Self';

          return (
            <div key={t.id} className="d-flex align-items-center justify-content-between p-3 bg-light rounded-3 border shadow-none">
              <div className="d-flex align-items-center gap-3 text-break">
                <input 
                  type="checkbox" 
                  className="form-check-input mt-0 cursor-pointer"
                  checked={isDone}
                  onChange={() => handleToggle(t.id, isDone)}
                  style={{ width: '18px', height: '18px' }}
                />
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className={`fw-bold small ${isDone ? 'text-decoration-line-through text-muted' : 'text-dark'}`}>
                      {t.title}
                    </span>
                    {(() => {
                      const ai = analyzeTaskComplexity(t.title);
                      return (
                        <span className={`badge border rounded-pill px-2 py-0.5 ${ai.badgeClass}`} style={{ fontSize: '0.65rem' }}>
                          <i className={`${ai.icon} me-1`}></i>
                          {ai.label}
                        </span>
                      );
                    })()}
                    {isAssignedTask && (
                      <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2 py-0.5" style={{ fontSize: '0.65rem' }}>
                        <i className="fa-solid fa-user-check me-1"></i>Assigned by HOD
                      </span>
                    )}
                  </div>
                  
                  {/* Completion Date & Time Stamp */}
                  {isDone && (
                    <div className="mt-1 text-success fw-semibold" style={{ fontSize: '0.72rem' }}>
                      <i className="fa-regular fa-clock me-1"></i>
                      Completed: {t.completed_at || 'Just Now'}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons: Delete & Completed Tick */}
              <div className="d-flex align-items-center gap-1.5 ms-2">
                <button 
                  onClick={() => handleDelete(t.id)} 
                  className="btn btn-link text-danger p-1 opacity-75 hover-opacity-100" 
                  title="Delete Task"
                >
                  <i className="fa-solid fa-trash-can fs-6"></i>
                </button>

                {!isDone && (
                  <button 
                    type="button"
                    onClick={() => handleMarkCompleted(t.id, t.title)}
                    className="btn btn-sm rounded-circle p-0 d-inline-flex align-items-center justify-content-center btn-outline-success"
                    style={{ width: '24px', height: '24px', fontSize: '0.68rem' }}
                    title="Mark Completed"
                  >
                    <i className="fa-solid fa-check fw-bold"></i>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="text-center text-muted py-4 small">
            <i className="fa-solid fa-clipboard-check d-block fs-3 mb-2 opacity-50"></i>
            No tasks found in this view.
          </div>
        )}
      </div>
    </div>
  );
};
