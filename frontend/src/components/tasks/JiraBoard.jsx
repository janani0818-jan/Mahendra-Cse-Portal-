import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { analyzeTaskComplexity } from '../../utils/aiTaskAnalyzer';
import { NotificationHistoryModal, saveToNotificationHistory } from './NotificationHistoryModal';

// Helper to extract the core given name (stripping honorifics and leading initials like A., R., C.B., etc.)
export const getCoreFirstName = (name = '') => {
  if (!name) return '';
  // Remove department tag like (AP/CSE)
  let cleaned = name.replace(/\(.*?\)/g, '').trim();
  // Remove title prefixes (Dr., Mr., Mrs., Ms., Prof.)
  cleaned = cleaned.replace(/^(dr\.|mr\.|mrs\.|ms\.|prof\.)\s+/i, '').trim();
  // Remove leading initials like "A. ", "R. ", "C.B. ", "M.A. ", "P. ", "K. ", "N. "
  cleaned = cleaned.replace(/^([a-z]\.\s*)+/i, '').trim();
  return cleaned || name;
};

// Backward-compatible alias
export const getCleanStaffName = getCoreFirstName;

// Helper function to check if two staff strings refer to the exact same staff member
export const isSameStaff = (staffA, staffB) => {
  if (!staffA || !staffB) return false;
  const aClean = getCoreFirstName(staffA).toLowerCase().trim();
  const bClean = getCoreFirstName(staffB).toLowerCase().trim();
  if (aClean && bClean && (aClean === bClean || aClean.includes(bClean) || bClean.includes(aClean))) {
    return true;
  }
  return false;
};

// All 27 Official CSE Faculty Staff Members sorted alphabetically by the first letter of their GIVEN NAME (not by initials)
export const cseFacultyList = [
  "Ms. V. Anitha (AP/CSE)",
  "Mrs. A. Aruna (AP/CSE)",
  "Mr. R. Ashok Kumar (AP/CSE)",
  "Mrs. P. Banupriya (AP/CSE)",
  "Mrs. M. Brindha (AP/CSE)",
  "Mrs. G. Deepa (AP/CSE)",
  "Ms. G. Divyabharathi (AP/CSE)",
  "Mr. R. Durairam (AP/CSE)",
  "Mrs. M. Gokila (AP/CSE)",
  "Mrs. P. Jayasutha (AP/CSE)",
  "Ms. R. Jeevadharshini (AP/CSE)",
  "Mrs. I. Jenifer (AP/CSE)",
  "Mr. C. Krishnan (AP/CSE)",
  "Mrs. C.B. Mayuri (AP/CSE)",
  "Mr. K. Meiyalagan (AP/CSE)",
  "Mr. A. Mohanasundaram (AP/CSE)",
  "Mrs. B. Mythily (AP/CSE)",
  "Mrs. M. Parvathi (AP/CSE)",
  "Mrs. E. Poongodi (AP/CSE)",
  "Ms. P. Ramya (AP/CSE)",
  "Mr. N. Sankar (AP/CSE)",
  "Ms. M. Sivadharshini (AP/CSE)",
  "Mrs. R. Sowmiya (AP/CSE)",
  "Mr. Tamizharasan (AP/CSE)",
  "Mrs. P. Thangam (AP/CSE)",
  "Mr. M. Vignesh (AP/CSE)",
  "Mrs. M.A. Yaazhini (AP/CSE)"
];

// Full CSE Staff List including HOD (28 Total)
export const cseStaffList = [
  "Dr. J. Stanly Jayaprakash (HOD / Professor)",
  ...cseFacultyList
];

// Helper function to check if a task's assignee matches a user
export const isStaffMatching = (assignedTo, user) => {
  if (!assignedTo || !user) return false;
  if (assignedTo === 'All Staff' || assignedTo === 'ALL_STAFF' || assignedTo.includes('All 27 Staff')) {
    return true;
  }
  const assigneeClean = getCoreFirstName(assignedTo).toLowerCase().trim();
  const userFullNameClean = getCoreFirstName(user.full_name || '').toLowerCase().trim();
  const usernameLower = (user.username || '').toLowerCase().trim();
  const emailLower = (user.email || '').toLowerCase().trim();

  // 1. Direct clean name match
  if (assigneeClean && userFullNameClean && (assigneeClean === userFullNameClean || assigneeClean.includes(userFullNameClean) || userFullNameClean.includes(assigneeClean))) {
    return true;
  }

  // 2. Match against username if not a generic system role
  const genericUsernames = ['staff', 'user', 'faculty', 'student', 'admin', 'hod', 'dean', 'principal'];
  if (usernameLower && !genericUsernames.includes(usernameLower)) {
    if (assigneeClean.includes(usernameLower) || usernameLower.includes(assigneeClean)) {
      return true;
    }
  }

  // 3. Match against email handle prefix
  if (emailLower && assigneeClean) {
    const emailPrefix = emailLower.split('@')[0].replace(/[^a-z]/g, '');
    if (emailPrefix && (emailPrefix.includes(assigneeClean) || assigneeClean.includes(emailPrefix))) {
      return true;
    }
  }

  return false;
};

export const JiraBoard = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const staffQuery = searchParams.get('staff');

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [assignedStaff, setAssignedStaff] = useState('');
  const [recentlyCompleted, setRecentlyCompleted] = useState({});
  const [progressDrafts, setProgressDrafts] = useState({});
  const [savingProgress, setSavingProgress] = useState({});

  // Warning Delete Confirmation Modal State
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // HOD Batch Delete Assigned Todo Tasks Modal State
  const [showHodDeleteModal, setShowHodDeleteModal] = useState(false);
  const [selectedTaskIdsToDelete, setSelectedTaskIdsToDelete] = useState([]);

  // Notification History Modal State
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Strict HOD Role Check
  const isHod = user?.role === 'HOD' || user?.username === 'hod' || (user?.full_name || '').toLowerCase().includes('stanly');

  useEffect(() => {
    if (staffQuery) {
      // Find full staff string matching query using isSameStaff
      const matched = cseStaffList.find(s => isSameStaff(s, staffQuery));
      if (matched) {
        setAssignedStaff(matched);
      }
    }
  }, [staffQuery]);

  // Instant Cross-Tab Real-Time Sync Channel (0ms latency across tabs and browsers)
  const syncChannelRef = useRef(null);

  // Pending operations counter: when > 0, polling is paused to prevent overwriting optimistic UI
  const pendingOpsRef = useRef(0);

  const syncFromLocalStorage = () => {
    try {
      const local = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
      if (local && Array.isArray(local) && local.length > 0) {
        setTasks(local);
      }
    } catch (e) {}
  };

  const fetchTasks = async () => {
    // Skip polling entirely while any write operation (status change, delete, create) is in-flight
    // This prevents the poller from overwriting optimistic UI with stale DB state
    if (pendingOpsRef.current > 0) return;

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

          // Find local counterpart to preserve in-flight optimistic status updates (< 4s)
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
    fetchTasks();

    const handleStorageChange = (e) => {
      if (!e || !e.key || e.key === 'cse_department_jira_tasks' || e.key === 'cse_staff_notifications') {
        syncFromLocalStorage();
      }
    };

    // Setup 0ms BroadcastChannel for instant cross-tab live synchronization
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
        } else if (data.type === 'TASK_PROGRESS_UPDATED') {
          setTasks(prev => {
            const updated = prev.map(t => t.id === data.taskId ? { ...t, work_done_so_far: data.work_done_so_far } : t);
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

    const interval = setInterval(fetchTasks, 1000);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      if (syncChannelRef.current) {
        syncChannelRef.current.close();
      }
    };
  }, []);

  const handleCreateTask = async (e) => {
    if (e) e.preventDefault();
    if (!isHod) return; // Strictly enforce that ONLY HOD can assign tasks to staff
    if (!newTaskTitle.trim()) return;

    const titleText = newTaskTitle.trim();
    const existingJiraTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
    const existingNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Auto-detect complexity using AI Analyzer
    const aiAnalysis = analyzeTaskComplexity(titleText);
    const autoPriority = aiAnalysis.label;

    // Case 1: Assign to All 27 Staff Members
    if (assignedStaff === 'ALL_STAFF') {
      const newTasksToAdd = [];
      const newNotifsToAdd = [];

      cseFacultyList.forEach((staffName, idx) => {
        const tId = `${Date.now()}_${idx}`;
        const taskObj = {
          id: tId,
          _created_at: Date.now(),
          title: titleText,
          status: 'Todo',
          priority: autoPriority,
          assigned_to_id: staffName,
          created_by: user?.username || 'hod',
          isPersonal: false,
          is_completed: false
        };
        newTasksToAdd.push(taskObj);

        const notifObj = {
          id: `${Date.now()}_notif_${idx}`,
          title: `📌 Task Assigned by HOD`,
          message: `HOD has assigned a task to you. Please complete it on time.`,
          taskTitle: titleText,
          priority: autoPriority,
          isTaskAssigned: true,
          staff: staffName,
          time: timeNow,
          read: false,
          whatsapp_url: `https://wa.me/?text=${encodeURIComponent(`📌 HOD Task Assignment\n\nTask: ${titleText}\nPriority: ${autoPriority}\n\nOpen the MIT CSE ERP Portal: ${window.location.origin}/tasks`)}`,
          sms_url: `sms:?body=${encodeURIComponent(`📌 HOD Task Assignment\n\nTask: ${titleText}\nPriority: ${autoPriority}\n\nOpen the MIT CSE ERP Portal: ${window.location.origin}/tasks`)}`
        };
        newNotifsToAdd.push(notifObj);
        saveToNotificationHistory(notifObj);

        api.post('/tasks/', {
          title: titleText,
          status: 'Todo',
          priority: autoPriority,
          assigned_to_id: staffName
        }).catch(() => { });
      });

      const updatedJiraTasks = [...newTasksToAdd, ...existingJiraTasks];
      localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updatedJiraTasks));
      localStorage.setItem('cse_staff_notifications', JSON.stringify([...newNotifsToAdd, ...existingNotifs]));
      window.dispatchEvent(new Event('storage'));

      // Broadcast all new tasks to all open tabs for 0ms instant display
      newTasksToAdd.forEach(t => {
        syncChannelRef.current?.postMessage({ type: 'TASK_CREATED', task: t });
      });

      setTasks(updatedJiraTasks);
      setNewTaskTitle('');
      setAssignedStaff('');
      setToastMsg("The task has been successfully sent");
      setTimeout(() => setToastMsg(null), 3500);
      return;
    }

    // Case 2: Assign to a Specific Staff Member
    const staffTarget = assignedStaff || cseFacultyList[0];

    // Prevent duplicate insertion within 2 seconds
    const isDuplicate = existingJiraTasks.some(
      (t) => (t.title || '').trim().toLowerCase() === titleText.toLowerCase() && 
             (t.assigned_to_id || '').trim().toLowerCase() === staffTarget.toLowerCase() && 
             (Date.now() - (l_created_at(t))) < 2000
    );
    if (isDuplicate) return;

    function l_created_at(t) {
      return t._created_at || (typeof t.id === 'string' && /^\d+$/.test(t.id) ? parseInt(t.id, 10) : 0);
    }

    const tempId = `temp_${Date.now()}`;
    const newTask = {
      id: tempId,
      _created_at: Date.now(),
      title: titleText,
      status: 'Todo',
      priority: autoPriority,
      assigned_to_id: staffTarget,
      created_by: user?.username || 'hod',
      isPersonal: false,
      is_completed: false
    };

    // Optimistically update local state & localStorage IMMEDIATELY so UI never lags
    const updatedJiraTasks = [newTask, ...existingJiraTasks];
    setTasks(updatedJiraTasks);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updatedJiraTasks));

    const newNotif = {
      id: Date.now().toString(),
      title: `📌 Task Assigned by HOD`,
      message: `HOD has assigned a task to you. Please complete it on time.`,
      taskTitle: titleText,
      priority: autoPriority,
      isTaskAssigned: true,
      staff: staffTarget,
      time: timeNow,
      read: false,
      whatsapp_url: `https://wa.me/?text=${encodeURIComponent(`📌 HOD Task Assignment\n\nTask: ${titleText}\nPriority: ${autoPriority}\n\nOpen the MIT CSE ERP Portal: ${window.location.origin}/tasks`)}`,
      sms_url: `sms:?body=${encodeURIComponent(`📌 HOD Task Assignment\n\nTask: ${titleText}\nPriority: ${autoPriority}\n\nOpen the MIT CSE ERP Portal: ${window.location.origin}/tasks`)}`
    };
    saveToNotificationHistory(newNotif);
    localStorage.setItem('cse_staff_notifications', JSON.stringify([newNotif, ...existingNotifs]));
    window.dispatchEvent(new Event('storage'));

    // Broadcast instant temporary task to staff tab
    syncChannelRef.current?.postMessage({ type: 'TASK_CREATED', task: newTask });
    setNewTaskTitle('');
    setAssignedStaff('');
    setToastMsg("The task has been successfully sent");
    setTimeout(() => setToastMsg(null), 3500);

    // Persist to backend database
    try {
      pendingOpsRef.current++;
      const res = await api.post('/tasks/', {
        title: titleText,
        status: 'Todo',
        priority: autoPriority,
        assigned_to_id: staffTarget,
        due_date: timeNow
      });

      if (res.data && res.data.id) {
        let notificationLinks = {};
        try {
          const linkRes = await api.get(`/tasks/${res.data.id}/notification-links`);
          notificationLinks = linkRes.data || {};
          // Directly open the assigned faculty's targeted WhatsApp and SMS composer.
          // Browsers may block automatic popups; the notification history still keeps both links.
          if (staffTarget !== 'ALL_STAFF') {
            if (notificationLinks.phone_configured && notificationLinks.whatsapp_url) window.open(notificationLinks.whatsapp_url, '_blank', 'noopener,noreferrer');
            if (notificationLinks.phone_configured && notificationLinks.sms_url) window.open(notificationLinks.sms_url, '_blank', 'noopener,noreferrer');
          }
        } catch (linkErr) { console.warn('Notification links unavailable:', linkErr); }
        const taskWithDbId = { ...newTask, ...res.data, id: res.data.id };
        const enrichedNotif = { ...newNotif, ...notificationLinks };
        saveToNotificationHistory(enrichedNotif);
        const latestNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
        localStorage.setItem('cse_staff_notifications', JSON.stringify([enrichedNotif, ...latestNotifs.filter(n => n.id !== newNotif.id)]));
        setTasks(prev => {
          const replaced = prev.map(t => (t.id === tempId || ((t.title || '').trim().toLowerCase() === titleText.toLowerCase() && (t.assigned_to_id || '').trim().toLowerCase() === staffTarget.toLowerCase())) ? taskWithDbId : t);
          localStorage.setItem('cse_department_jira_tasks', JSON.stringify(replaced));
          return replaced;
        });

        // Broadcast official DB UUID to other open tabs
        syncChannelRef.current?.postMessage({
          type: 'TASK_SYNC_ID',
          tempId: tempId,
          realId: res.data.id,
          task: taskWithDbId
        });
      }
    } catch (err) {
      console.warn('Backend save notice:', err);
    } finally {
      pendingOpsRef.current = Math.max(0, pendingOpsRef.current - 1);
    }
  };

  const handleStatusChange = async (taskId, newStatus, taskItem) => {
    const timestamp = newStatus === 'Completed' ? new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : undefined;
    const targetTask = taskItem || tasks.find(t => t.id === taskId) || tasks.find(t => (t.title || '').trim().toLowerCase() === (taskId || '').trim().toLowerCase());
    const isCompleted = newStatus === 'Completed';
    const now = Date.now();

    const targetId = targetTask?.id || taskId;
    const targetTitle = targetTask?.title || '';
    const targetAssignee = targetTask?.assigned_to_id || '';

    // FREEZE polling immediately so the 250ms poller cannot overwrite our optimistic state
    pendingOpsRef.current++;

    if (isCompleted) {
      setRecentlyCompleted(prev => ({ ...prev, [targetId]: now }));
      setTimeout(() => {
        setRecentlyCompleted(prev => {
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
      }, 3000);
    }

    const updated = tasks.map(t => {
      const isMatch = t.id === targetId || 
        (targetTitle && (t.title || '').trim().toLowerCase() === targetTitle.trim().toLowerCase() && 
         (t.assigned_to_id || '').trim().toLowerCase() === targetAssignee.trim().toLowerCase());
      if (isMatch) {
        return {
          ...t,
          status: newStatus,
          is_completed: isCompleted,
          completed_at: timestamp || (newStatus === 'Completed' ? t.completed_at : undefined),
          _updated_locally_at: now
        };
      }
      return t;
    });

    setTasks(updated);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));

    // Broadcast status change immediately (0ms) to HOD tab and all open windows
    syncChannelRef.current?.postMessage({ 
      type: 'TASK_STATUS_CHANGED', 
      taskId: targetId, 
      status: newStatus, 
      is_completed: isCompleted, 
      timestamp, 
      targetTitle: targetTitle, 
      targetAssignee: targetAssignee,
      _updated_locally_at: now
    });

    // Dispatch completion notification to HOD when a task is moved to Completed!
    if (isCompleted && targetTask && !isHod) {
      const staffName = user?.full_name || user?.username || targetAssignee || 'Staff Member';
      const hodNotif = {
        id: Date.now().toString(),
        title: `Task Completed by ${staffName}`,
        message: `${staffName} completed the assigned task: "${targetTitle}".`,
        staff: 'hod',
        isHodAlert: true,
        isTaskCompleted: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      };

      saveToNotificationHistory(hodNotif);
      const existingNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
      const cleanTaskTitle = targetTitle.trim().toLowerCase();
      const remainingNotifs = existingNotifs.filter(n => {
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

      localStorage.setItem('cse_staff_notifications', JSON.stringify([hodNotif, ...remainingNotifs]));
      window.dispatchEvent(new Event('storage'));
    }

    // Persist to DB, then UNFREEZE polling so the next cycle reads committed state
    try {
      await api.put(`/tasks/${encodeURIComponent(targetId)}`, { 
        status: newStatus, 
        is_completed: isCompleted,
        title: targetTitle,
        assigned_to_id: targetAssignee
      });
    } catch (err) {
      if (targetTitle) {
        try {
          await api.put(`/tasks/${encodeURIComponent(targetTitle)}`, { 
            status: newStatus, 
            is_completed: isCompleted,
            title: targetTitle,
            assigned_to_id: targetAssignee
          });
        } catch (e) { }
      }
    } finally {
      // UNFREEZE: the next poll cycle will read the committed DB state
      pendingOpsRef.current = Math.max(0, pendingOpsRef.current - 1);
    }
  };

  const saveWorkDone = async (taskItem) => {
    const targetId = taskItem?.id;
    if (!targetId) return;
    const workDone = progressDrafts[targetId] ?? taskItem.work_done_so_far ?? '';
    setSavingProgress(prev => ({ ...prev, [targetId]: true }));
    try {
      const res = await api.put(`/tasks/${encodeURIComponent(targetId)}`, {
        title: taskItem.title,
        assigned_to_id: taskItem.assigned_to_id,
        work_done_so_far: workDone
      });
      const saved = res.data || {};
      setTasks(prev => {
        const updated = prev.map(t => t.id === targetId ? { ...t, ...saved, work_done_so_far: workDone, _updated_locally_at: Date.now() } : t);
        localStorage.setItem('cse_department_jira_tasks', JSON.stringify(updated));
        return updated;
      });
      syncChannelRef.current?.postMessage({ type: 'TASK_PROGRESS_UPDATED', taskId: targetId, work_done_so_far: workDone });
      setToastMsg('Work progress saved');
    } catch (err) {
      setToastMsg('Could not save work progress');
    } finally {
      setSavingProgress(prev => ({ ...prev, [targetId]: false }));
    }
  };

  const confirmDeleteTask = async (taskId, taskItem) => {
    const targetTask = taskItem || tasks.find(t => t.id === taskId) || tasks.find(t => (t.title || '').trim().toLowerCase() === (taskId || '').trim().toLowerCase());
    const isHodAssigned = targetTask && !targetTask.isPersonal && targetTask.assigned_to_id !== 'Self' && !isHod;

    const targetId = targetTask?.id || taskId;
    const targetTitle = (targetTask?.title || '').trim();
    const targetAssignee = (targetTask?.assigned_to_id || '').trim();

    // FREEZE polling so deleted task cannot be resurrected by a stale DB read
    pendingOpsRef.current++;

    // Mark as recently deleted to prevent polling resurrecting it for 8 seconds
    const deletedKey = `${targetTitle.toLowerCase()}_${targetAssignee.toLowerCase()}`;
    const now = Date.now();
    try {
      const recentlyDeleted = JSON.parse(localStorage.getItem('cse_recently_deleted_tasks') || '{}');
      if (deletedKey) recentlyDeleted[deletedKey] = now;
      if (targetTitle) recentlyDeleted[targetTitle.toLowerCase()] = now;
      if (targetId) recentlyDeleted[targetId.toLowerCase()] = now;
      localStorage.setItem('cse_recently_deleted_tasks', JSON.stringify(recentlyDeleted));
    } catch (e) {}

    // Filter out target task by ID and by matching title+assignee
    const remaining = tasks.filter(t => {
      if (t.id === targetId || t.id === taskId) return false;
      if (targetTitle && targetAssignee && (t.title || '').trim().toLowerCase() === targetTitle.toLowerCase() && (t.assigned_to_id || '').trim().toLowerCase() === targetAssignee.toLowerCase()) {
        return false;
      }
      return true;
    });

    setTasks(remaining);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(remaining));

    // Broadcast delete event immediately (0ms) to other tabs
    syncChannelRef.current?.postMessage({
      type: 'TASK_DELETED',
      taskId: targetId,
      title: targetTitle,
      assignee: targetAssignee
    });

    // Remove the assignment notification from the staff's notification list
    const existingNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    let remainingNotifs = existingNotifs;
    if (targetTask) {
      const cleanTaskTitle = targetTitle.toLowerCase();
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

    // Notify HOD that this staff member deleted the task
    if (isHodAssigned && targetTask) {
      const staffName = user?.full_name || user?.username || targetAssignee || 'Staff Member';
      const hodNotif = {
        id: Date.now().toString(),
        title: `Task Deleted by ${staffName}`,
        message: `${staffName} deleted the task: "${targetTitle}" assigned by HOD.`,
        staff: 'hod',
        isHodAlert: true,
        isTaskDeleted: true,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      };
      saveToNotificationHistory(hodNotif);
      remainingNotifs = [hodNotif, ...remainingNotifs];
    }

    localStorage.setItem('cse_staff_notifications', JSON.stringify(remainingNotifs));
    window.dispatchEvent(new Event('storage'));
    setTaskToDelete(null);

    try {
      const queryParams = new URLSearchParams();
      if (targetTitle) queryParams.append('title', targetTitle);
      if (targetAssignee) queryParams.append('assigned_to', targetAssignee);
      const url = `/tasks/${encodeURIComponent(targetId)}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      await api.delete(url);
    } catch (err) {
      if (targetTitle) {
        try {
          await api.delete(`/tasks/${encodeURIComponent(targetTitle)}?title=${encodeURIComponent(targetTitle)}`);
        } catch (e) { }
      }
    } finally {
      // UNFREEZE polling after DB delete is committed
      pendingOpsRef.current = Math.max(0, pendingOpsRef.current - 1);
    }
  };

  // 3 Columns: Todo, In Progress, Completed
  const columns = ['Todo', 'In Progress', 'Completed'];

  // Filter tasks strictly for Jira Board:
  // - In HOD Jira Board: Completed tasks MUST NOT show in HOD Jira tool! (Completed column remains empty, only Todo and In Progress show!)
  // - In staff Jira Board: Completed tasks show for 3 seconds after completion, then disappear into Personal Staff Task Manager Completed tab!
  const filteredTasks = tasks.filter(t => {
    if (t.assigned_to_id === 'Self' || t.isPersonal) return false;

    const assignee = (t.assigned_to_id || '').trim();
    if (!assignee) return false;

    const isTaskDone = t.status === 'Completed' || t.is_completed;

    // 1. If HOD is viewing the Jira Board:
    // Completed column in HOD board should remain empty (only Todo & In Progress show)
    if (isHod) {
      if (isTaskDone) return false;

      // If navigated to a specific staff member's task board via ?staff=...
      if (staffQuery) {
        return isSameStaff(assignee, staffQuery) || isStaffMatching(assignee, { full_name: staffQuery, username: staffQuery });
      }
      // General HOD Board: Show all staff tasks in Todo and In Progress only
      return true;
    }

    // 2. If a faculty staff member is viewing their Jira Board:
    const isMyTask = isStaffMatching(assignee, user);
    if (!isMyTask) return false;

    // In staff Jira board: completed tasks show for 3 seconds after completion, then disappear
    if (isTaskDone) {
      const cTime = recentlyCompleted[t.id];
      if (cTime && (Date.now() - cTime < 3000)) {
        return true;
      }
      return false; // After 3 seconds, it is gone from the staff Jira board into Personal Staff Task Manager!
    }

    return true;
  });

  // Compute all assigned Todo tasks on current board view (scoped to filtered staff if staffQuery is active)
  const hodTodoTasks = (staffQuery ? filteredTasks : tasks).filter(t => {
    if (t.assigned_to_id === 'Self' || t.isPersonal) return false;
    const assignee = (t.assigned_to_id || '').trim();
    if (!assignee) return false;
    const isTaskDone = t.status === 'Completed' || t.is_completed;
    if (isTaskDone) return false;
    return (t.status === 'Todo' || !t.status);
  });

  const handleBatchDelete = async (idsToDelete) => {
    if (!idsToDelete || idsToDelete.length === 0) return;

    // Filter tasks
    const remaining = tasks.filter(t => !idsToDelete.includes(t.id));
    setTasks(remaining);
    localStorage.setItem('cse_department_jira_tasks', JSON.stringify(remaining));

    // Remove assignment notifications from cse_staff_notifications for deleted tasks
    const deletedTasks = tasks.filter(t => idsToDelete.includes(t.id));
    const deletedTitles = deletedTasks.map(t => (t.title || '').trim().toLowerCase());

    const existingNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    const cleanNotifs = existingNotifs.filter(n => {
      if (!n) return false;
      const notifTitle = (n.taskTitle || n.title || '').toLowerCase();
      const notifMsg = (n.message || '').toLowerCase();
      if (deletedTitles.some(dt => dt && (notifTitle.includes(dt) || notifMsg.includes(dt)))) {
        return false;
      }
      return true;
    });
    localStorage.setItem('cse_staff_notifications', JSON.stringify(cleanNotifs));
    window.dispatchEvent(new Event('storage'));

    // Backend deletion calls
    idsToDelete.forEach(id => {
      api.delete(`/tasks/${id}`).catch(() => { });
    });

    setShowHodDeleteModal(false);
    setSelectedTaskIdsToDelete([]);
    setToastMsg(idsToDelete.length === 1 ? "The task has been successfully deleted" : `${idsToDelete.length} tasks have been successfully deleted`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const boardHeaderTitle = staffQuery
    ? `${staffQuery} Jira Task Board`
    : isHod
      ? 'Dr. J. Stanly Jayaprakash (HOD) Jira Task Board'
      : `${user?.full_name || user?.username || 'Staff'} Jira Task Board`;

  return (
    <div className="bg-white p-4 rounded-4 shadow-sm">

      {/* Task Creation & Notification Success Banner */}
      {toastMsg && (
        <div className="alert alert-success alert-dismissible fade show rounded-3 mb-3 d-flex align-items-center gap-2 shadow-sm py-2.5 px-3 border border-success border-opacity-25 bg-success bg-opacity-10" role="alert">
          <i className="fa-solid fa-circle-check text-success fs-5"></i>
          <span className="fw-bold text-dark">{typeof toastMsg === 'object' ? (toastMsg.title || toastMsg.message) : toastMsg}</span>
          <button type="button" className="btn-close py-2 ms-auto" onClick={() => setToastMsg(null)}></button>
        </div>
      )}

      {/* Header & Task Creation Controls */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h4 className="fw-bold m-0" style={{ color: '#0b132b' }}>
              <i className="fa-solid fa-kanban me-2 text-info"></i> {boardHeaderTitle}
            </h4>
            {isHod && !staffQuery && (
              <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-1 small">
                27 Faculty Members
              </span>
            )}
            {isHod && staffQuery && (
              <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 rounded-pill px-2.5 py-1 small">
                <i className="fa-solid fa-filter me-1"></i>Filtered Staff View
              </span>
            )}
            <button
              type="button"
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1 fw-bold shadow-sm d-flex align-items-center gap-1.5"
              style={{ fontSize: '0.74rem' }}
              onClick={() => setShowHistoryModal(true)}
            >
              <i className="fa-solid fa-clock-rotate-left text-primary"></i>
              <span>Notification History</span>
            </button>
            {staffQuery && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-pill px-2.5 py-0.5"
                style={{ fontSize: '0.72rem' }}
                onClick={() => setSearchParams({})}
              >
                <i className="fa-solid fa-xmark me-1"></i> Clear Filter
              </button>
            )}
          </div>
          <p className="text-muted small mb-0">Department Jira workflow & staff assignment board</p>
        </div>

        {/* Task Creation Form with Staff Assignee Selector (ONLY visible for HOD) */}
        {isHod && (
          <div className="d-flex flex-column align-items-end">
            <form onSubmit={handleCreateTask} className="d-flex gap-2 align-items-center flex-wrap">
              <input
                type="text"
                className="form-control form-control-sm rounded-3 shadow-none"
                placeholder="Enter task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                style={{ minWidth: '220px' }}
                required
              />

              {/* Staff Search Dropdown */}
              <select
                className="form-select form-select-sm rounded-3 text-truncate fw-semibold shadow-none"
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
                style={{ maxWidth: '260px' }}
                required
              >
                <option value="">👤 Select Assignee Staff...</option>
                <option value="ALL_STAFF" className="fw-bold text-primary">👥 All 27 Staff Members (Broadcast to Entire Faculty)</option>
                <optgroup label="Individual CSE Faculty (27 Members)">
                  {cseFacultyList.map((staff, idx) => (
                    <option key={idx} value={staff}>{idx + 1}. {staff}</option>
                  ))}
                </optgroup>
              </select>

              <div className="d-flex gap-2 align-items-center">
                <button
                  type="submit"
                  className="btn btn-sm text-white px-3 fw-bold rounded-3 shadow-sm"
                  style={{ backgroundColor: '#0b132b' }}
                >
                  <i className="fa-solid fa-plus me-1"></i> Assign Task
                </button>

                <button
                  type="button"
                  className={`btn btn-sm px-3 fw-bold rounded-3 shadow-sm d-flex align-items-center gap-1.5 transition-all ${hodTodoTasks.length > 0
                      ? 'btn-danger text-white'
                      : 'btn-outline-secondary opacity-50'
                    }`}
                  disabled={hodTodoTasks.length === 0}
                  onClick={() => {
                    if (hodTodoTasks.length > 0) {
                      setSelectedTaskIdsToDelete(hodTodoTasks.map(t => t.id));
                      setShowHodDeleteModal(true);
                    }
                  }}
                  title={hodTodoTasks.length === 0 ? "No active Todo tasks to delete" : `Delete assigned tasks (${hodTodoTasks.length} in Todo)`}
                >
                  <i className="fa-solid fa-trash-can"></i>
                  <span>Delete Task{hodTodoTasks.length > 0 ? ` (${hodTodoTasks.length})` : ''}</span>
                </button>
              </div>
            </form>

            {/* Real-Time AI Task Complexity Live Evaluation Indicator */}
            {newTaskTitle.trim() && (
              <div className="mt-1.5 d-flex align-items-center gap-1.5 text-nowrap" style={{ fontSize: '0.72rem' }}>
                <span className="text-muted fw-semibold">
                  <i className="fa-solid fa-wand-magic-sparkles text-primary me-1"></i>AI Analysis:
                </span>
                {(() => {
                  const ai = analyzeTaskComplexity(newTaskTitle);
                  return (
                    <span className={`badge border rounded-pill px-2 py-0.5 ${ai.badgeClass}`}>
                      <i className={`${ai.icon} me-1`}></i>
                      {ai.label} — {ai.reason}
                    </span>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3 Column Kanban Jira Board */}
      <div className="row g-3">
        {columns.map((col) => {
          const colClean = col.toLowerCase().replace(/\s+/g, '');
          const colTasks = filteredTasks.filter(t => {
            const taskStatus = (t.status || 'Todo').toLowerCase().replace(/\s+/g, '');
            return taskStatus === colClean;
          });
          // Sort tasks alphabetically by assigned staff name (A to Z)
          const sortedColTasks = [...colTasks].sort((a, b) => {
            const nameA = getCleanStaffName(a.assigned_to_id || a.title || '');
            const nameB = getCleanStaffName(b.assigned_to_id || b.title || '');
            return nameA.localeCompare(nameB);
          });

          return (
            <div key={col} className="col-12 col-md-4">
              <div className="p-3 bg-light rounded-4 h-100 border border-secondary border-opacity-25">

                {/* Column Header */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge rounded-pill px-2.5 py-1 ${col === 'Todo' ? 'bg-secondary' : col === 'In Progress' ? 'bg-primary' : 'bg-success'}`}>
                      {col}
                    </span>
                  </div>
                  <span className="badge bg-dark rounded-circle px-2">{sortedColTasks.length}</span>
                </div>

                {/* Cards Container */}
                <div className="d-flex flex-column gap-2" style={{ minHeight: '120px' }}>
                  {sortedColTasks.map((t) => {
                    const aiComplexity = analyzeTaskComplexity(t.title, t.description);
                    return (
                      <div key={t.id} className="card border-0 shadow-sm p-3 rounded-3 bg-white">

                        {/* Assignee Badge */}
                        {t.assigned_to_id && (
                          <div className="mb-1.5">
                            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2 py-0.5 text-truncate d-inline-flex align-items-center gap-1" style={{ fontSize: '0.68rem', maxWidth: '100%' }}>
                              <i className="fa-solid fa-user-tag"></i> {t.assigned_to_id}
                            </span>
                          </div>
                        )}

                        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                          <div>
                            <span className="fw-bold text-dark small d-block">{t.title}</span>
                            {col === 'Completed' && (
                              <span className="text-success small opacity-75 mt-1 d-block" style={{ fontSize: '0.68rem' }}>
                                <i className="fa-regular fa-clock me-1"></i>
                                Completed: {t.completed_at || 'Just Now'}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => setTaskToDelete(t)}
                            className="btn btn-link text-danger p-0 border-0 opacity-75 hover-opacity-100"
                            title="Delete Card"
                          >
                            <i className="fa-solid fa-trash-can small"></i>
                          </button>
                        </div>

                        {col === 'In Progress' && (t.work_done_so_far || isStaffMatching(t.assigned_to_id, user)) && (
                          <div className="mt-2 p-2 rounded-3 border bg-light">
                            <label className="form-label fw-semibold small mb-1 text-dark">
                              <i className="fa-solid fa-pen-to-square text-primary me-1"></i> Work Done So Far
                            </label>
                            {isStaffMatching(t.assigned_to_id, user) && !isHod ? (
                              <>
                                <textarea
                                  className="form-control form-control-sm"
                                  rows="3"
                                  placeholder="Type what you have completed so far..."
                                  value={progressDrafts[t.id] ?? t.work_done_so_far ?? ''}
                                  onChange={(e) => setProgressDrafts(prev => ({ ...prev, [t.id]: e.target.value }))}
                                />
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm mt-2 rounded-pill px-3"
                                  onClick={() => saveWorkDone(t)}
                                  disabled={savingProgress[t.id]}
                                >
                                  {savingProgress[t.id] ? 'Saving...' : 'Save Progress'}
                                </button>
                              </>
                            ) : (
                              <div className="small text-secondary" style={{ whiteSpace: 'pre-wrap' }}>
                                {t.work_done_so_far || 'No progress update yet.'}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Card Footer: AI Complexity Badge & Column Status Selector */}
                        <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                          <span
                            className={`badge border px-2 py-0.5 rounded-pill ${aiComplexity.badgeClass}`}
                            style={{ fontSize: '0.68rem' }}
                            title={`AI Evaluated: ${aiComplexity.reason}`}
                          >
                            <i className={`${aiComplexity.icon} me-1`}></i>
                            {aiComplexity.label}
                          </span>
                          <select
                            className="form-select form-select-sm py-0 px-1 text-muted rounded-2"
                            style={{ fontSize: '0.72rem', width: 'auto' }}
                            value={t.status || 'Todo'}
                            onChange={(e) => handleStatusChange(t.id, e.target.value, t)}
                            title="Change status"
                          >
                            {columns.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                      </div>
                    );
                  })}

                  {sortedColTasks.length === 0 && (
                    <div className="text-center text-muted small py-4 italic opacity-75">
                      No cards
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* In-Page Warning Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content rounded-4 border-0 shadow-lg text-dark">
              <div className="modal-header bg-danger text-white rounded-top-4 py-2.5 px-3">
                <h6 className="modal-title fw-bold fs-6 m-0">
                  <i className="fa-solid fa-triangle-exclamation me-2 text-warning"></i>
                  Confirm Task Deletion
                </h6>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setTaskToDelete(null)}
                ></button>
              </div>

              <div className="modal-body p-4 text-center">
                <p className="small mb-3 text-secondary">
                  Are you sure you want to delete task: <strong>"{taskToDelete.title}"</strong>?
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button
                    type="button"
                    className="btn btn-light btn-sm rounded-pill px-3 fw-semibold"
                    onClick={() => setTaskToDelete(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm rounded-pill px-3 fw-bold"
                    onClick={() => confirmDeleteTask(taskToDelete.id, taskToDelete)}
                  >
                    Delete Task
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HOD Batch Delete Assigned Todo Tasks Modal */}
      {showHodDeleteModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow-lg text-dark">
              <div className="modal-header bg-danger text-white rounded-top-4 py-3 px-4 d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                  <i className="fa-solid fa-trash-can fs-5"></i>
                  <h5 className="modal-title fw-bold fs-6 m-0">
                    Delete Assigned Todo Tasks
                  </h5>
                  <span className="badge bg-white text-danger rounded-pill px-2.5 py-0.5 fw-bold small ms-1">
                    {hodTodoTasks.length} Active Tasks
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white shadow-none"
                  onClick={() => setShowHodDeleteModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4">
                {/* Control bar: select all / selection count */}
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      id="selectAllHodTasks"
                      className="form-check-input mt-0 cursor-pointer"
                      checked={selectedTaskIdsToDelete.length > 0 && selectedTaskIdsToDelete.length === hodTodoTasks.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTaskIdsToDelete(hodTodoTasks.map(t => t.id));
                        } else {
                          setSelectedTaskIdsToDelete([]);
                        }
                      }}
                      style={{ width: '18px', height: '18px' }}
                    />
                    <label htmlFor="selectAllHodTasks" className="fw-semibold small cursor-pointer text-dark mb-0">
                      {selectedTaskIdsToDelete.length === hodTodoTasks.length ? 'Deselect All' : 'Select All'}
                    </label>
                  </div>

                  <span className="badge bg-light text-secondary border rounded-pill px-3 py-1 small fw-semibold">
                    {selectedTaskIdsToDelete.length} of {hodTodoTasks.length} selected
                  </span>
                </div>

                {/* List of Todo Tasks */}
                <div className="d-flex flex-column gap-2" style={{ maxHeight: '380px', overflowY: 'auto' }}>
                  {[...hodTodoTasks].sort((a, b) => {
                    const nameA = (a.assigned_to_id || '').toLowerCase();
                    const nameB = (b.assigned_to_id || '').toLowerCase();
                    return nameA.localeCompare(nameB);
                  }).map((t) => {
                    const isSelected = selectedTaskIdsToDelete.includes(t.id);
                    const aiComplexity = analyzeTaskComplexity(t.title, t.description);
                    return (
                      <div
                        key={t.id}
                        className={`p-3 rounded-3 border d-flex align-items-center justify-content-between gap-3 cursor-pointer transition-all ${isSelected ? 'bg-danger bg-opacity-10 border-danger border-opacity-40' : 'bg-light border-light'
                          }`}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedTaskIdsToDelete(prev => prev.filter(id => id !== t.id));
                          } else {
                            setSelectedTaskIdsToDelete(prev => [...prev, t.id]);
                          }
                        }}
                      >
                        <div className="d-flex align-items-center gap-3 flex-grow-1 text-break">
                          <input
                            type="checkbox"
                            className="form-check-input mt-0 cursor-pointer flex-shrink-0"
                            checked={isSelected}
                            onChange={() => { }} // toggled via row click
                            style={{ width: '18px', height: '18px' }}
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                              <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-0.5 small fw-semibold">
                                <i className="fa-solid fa-user-tag me-1"></i>{t.assigned_to_id}
                              </span>
                              <span className={`badge border rounded-pill px-2 py-0.5 ${aiComplexity.badgeClass}`} style={{ fontSize: '0.65rem' }}>
                                <i className={`${aiComplexity.icon} me-1`}></i>{aiComplexity.label}
                              </span>
                            </div>
                            <div className="fw-bold text-dark fs-6 lh-sm">{t.title}</div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger rounded-circle p-0 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: '30px', height: '30px' }}
                          title="Delete only this task"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBatchDelete([t.id]);
                          }}
                        >
                          <i className="fa-solid fa-trash-can small"></i>
                        </button>
                      </div>
                    );
                  })}

                  {hodTodoTasks.length === 0 && (
                    <div className="text-center text-muted py-4 small">
                      <i className="fa-solid fa-check-double fs-3 d-block mb-2 opacity-50"></i>
                      No active Todo tasks available to delete.
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer border-0 p-3 pt-2 d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-light btn-sm rounded-pill px-3.5 fw-semibold"
                  onClick={() => setShowHodDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5"
                  disabled={selectedTaskIdsToDelete.length === 0}
                  onClick={() => handleBatchDelete(selectedTaskIdsToDelete)}
                >
                  <i className="fa-solid fa-trash-can"></i>
                  <span>Delete Selected ({selectedTaskIdsToDelete.length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification History Modal */}
      <NotificationHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        user={user}
      />
    </div>
  );
};
