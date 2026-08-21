import React, { useState, useEffect } from 'react';
import { isStaffMatching } from './JiraBoard';

export const saveToNotificationHistory = (notif) => {
  if (!notif) return;
  try {
    const existing = JSON.parse(localStorage.getItem('cse_staff_notification_history') || '[]');
    const notifItem = {
      ...notif,
      id: notif.id || Date.now().toString(),
      recordedAt: notif.recordedAt || new Date().toISOString(),
      displayDate: notif.displayDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      displayTime: notif.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    // Prevent immediate duplicate
    const isDup = existing.some(item => 
      item.title === notifItem.title && 
      item.message === notifItem.message && 
      item.staff === notifItem.staff &&
      Math.abs(new Date(item.recordedAt || 0) - new Date(notifItem.recordedAt)) < 2000
    );

    if (!isDup) {
      localStorage.setItem('cse_staff_notification_history', JSON.stringify([notifItem, ...existing]));
      window.dispatchEvent(new Event('storage'));
    }
  } catch (e) {}
};

export const NotificationHistoryModal = ({ isOpen, onClose, user }) => {
  const [historyList, setHistoryList] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const isHodUser = user?.role === 'HOD' || user?.username === 'hod' || (user?.full_name || '').toLowerCase().includes('stanly');

  const loadHistory = () => {
    try {
      const historyRaw = JSON.parse(localStorage.getItem('cse_staff_notification_history') || '[]');
      const activeNotifs = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
      const jiraTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');

      // Synthesize full history from history log + active notifs + completed tasks
      const combinedMap = new Map();

      // 1. Add all explicit history items
      historyRaw.forEach(item => {
        if (item && item.id) {
          combinedMap.set(item.id, item);
        }
      });

      // 2. Add current active notifications if not already present
      activeNotifs.forEach(item => {
        if (item && item.id && !combinedMap.has(item.id)) {
          combinedMap.set(item.id, {
            ...item,
            recordedAt: new Date().toISOString(),
            displayDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            displayTime: item.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      });

      // 3. Ensure all assigned tasks from jira board are represented in history
      jiraTasks.forEach(task => {
        if (task && task.assigned_to_id && task.assigned_to_id !== 'Self') {
          const assignKey = `assign_${task.id}`;
          if (!combinedMap.has(assignKey) && !combinedMap.has(task.id)) {
            combinedMap.set(assignKey, {
              id: assignKey,
              title: `📌 Task Assigned by HOD`,
              message: `HOD has assigned a task to you. Please complete it on time.`,
              taskTitle: task.title,
              staff: task.assigned_to_id,
              priority: task.priority || 'Medium',
              isTaskAssigned: true,
              recordedAt: new Date(Number(task.id) || Date.now()).toISOString(),
              displayDate: task.created_at || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              displayTime: task.time || 'Assigned'
            });
          }

          if (task.is_completed || task.status === 'Completed') {
            const compKey = `comp_${task.id}`;
            if (!combinedMap.has(compKey)) {
              combinedMap.set(compKey, {
                id: compKey,
                title: `Task Completed by ${task.assigned_to_id}`,
                message: `${task.assigned_to_id} completed the assigned task: "${task.title}".`,
                staff: 'hod',
                isHodAlert: true,
                taskTitle: task.title,
                isTaskCompleted: true,
                recordedAt: new Date().toISOString(),
                displayDate: task.completed_at || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                displayTime: task.completed_at || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              });
            }
          }
        }
      });

      const allItems = Array.from(combinedMap.values());

      // Filter for the logged in user
      const userFiltered = allItems.filter(n => {
        if (!n) return false;
        if (isHodUser) {
          // HOD sees all department task notifications and alerts
          return true;
        }
        // Staff members see tasks assigned to them or completed by them
        if (n.isHodAlert && n.staff === 'hod') {
          // Check if it mentions current staff
          return isStaffMatching(n.title || n.message, user);
        }
        return isStaffMatching(n.staff, user);
      });

      setHistoryList(userFiltered);
    } catch (e) {
      setHistoryList([]);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  // Filter by category
  const filteredByType = historyList.filter(item => {
    const titleLower = (item.title || '').toLowerCase();
    const msgLower = (item.message || '').toLowerCase();
    const isDeleted = item.isTaskDeleted || titleLower.includes('deleted') || msgLower.includes('deleted');
    const isCompleted = !isDeleted && (item.isTaskCompleted || item.isHodAlert || titleLower.includes('completed') || msgLower.includes('completed'));
    const isAssigned = !isDeleted && !isCompleted && (item.isTaskAssigned || titleLower.includes('assigned') || msgLower.includes('assigned'));

    if (filterType === 'assigned') return isAssigned;
    if (filterType === 'completed') return isCompleted;
    if (filterType === 'deleted') return isDeleted;
    return true;
  });

  // Filter by search query
  const displayItems = filteredByType.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const t = (item.title || '').toLowerCase();
    const m = (item.message || '').toLowerCase();
    const s = (item.staff || '').toLowerCase();
    const tt = (item.taskTitle || '').toLowerCase();
    return t.includes(q) || m.includes(q) || s.includes(q) || tt.includes(q);
  });

  const handleConfirmClear = () => {
    localStorage.setItem('cse_staff_notification_history', JSON.stringify([]));
    setHistoryList([]);
    setShowConfirmClear(false);
  };

  return (
    <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 1070 }}>
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content rounded-4 border-0 shadow-lg text-dark">
          
          {/* Header */}
          <div className="modal-header text-white rounded-top-4 py-3 px-4 d-flex justify-content-between align-items-center" style={{ backgroundColor: '#0b132b' }}>
            <div className="d-flex align-items-center gap-2">
              <i className="fa-solid fa-clock-rotate-left text-warning fs-5"></i>
              <h5 className="modal-title fw-bold fs-6 m-0">
                Notification & Task History
              </h5>
            </div>
            <button 
              type="button" 
              className="btn-close btn-close-white shadow-none" 
              onClick={onClose}
            ></button>
          </div>

          {/* Controls: Search & Category Filter Tabs */}
          <div className="p-3 pb-2 border-bottom bg-light">
            <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-2.5">
              <div className="input-group input-group-sm rounded-3 shadow-none flex-grow-1" style={{ maxWidth: '350px' }}>
                <span className="input-group-text bg-white border-end-0 text-muted">
                  <i className="fa-solid fa-magnifying-glass"></i>
                </span>
                <input 
                  type="text" 
                  className="form-control border-start-0 shadow-none bg-white"
                  placeholder="Search history by task or staff name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    className="btn btn-outline-secondary bg-white border-start-0 text-muted" 
                    type="button" 
                    onClick={() => setSearchQuery('')}
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>

              {showConfirmClear ? (
                <div className="d-flex align-items-center gap-2 p-1.5 px-2 bg-danger bg-opacity-10 border border-danger border-opacity-30 rounded-pill ms-auto">
                  <span className="small text-danger fw-bold" style={{ fontSize: '0.74rem' }}>
                    <i className="fa-solid fa-triangle-exclamation me-1"></i> Clear all history?
                  </span>
                  <button 
                    type="button" 
                    className="btn btn-danger btn-sm rounded-pill px-2.5 py-0.5 fw-bold shadow-none"
                    style={{ fontSize: '0.72rem' }}
                    onClick={handleConfirmClear}
                  >
                    Yes, Clear
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-light btn-sm rounded-pill px-2 py-0.5 fw-semibold border shadow-none"
                    style={{ fontSize: '0.72rem' }}
                    onClick={() => setShowConfirmClear(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                historyList.length > 0 && (
                  <button 
                    type="button" 
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold ms-auto shadow-none"
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => setShowConfirmClear(true)}
                  >
                    <i className="fa-solid fa-trash-can me-1"></i> Clear History
                  </button>
                )
              )}
            </div>

            {/* Filter Pills */}
            <div className="d-flex gap-1.5 flex-wrap">
              <button 
                type="button" 
                className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${filterType === 'all' ? 'btn-dark text-white' : 'btn-white border text-secondary bg-white'}`}
                style={{ fontSize: '0.75rem' }}
                onClick={() => setFilterType('all')}
              >
                All History
              </button>
              <button 
                type="button" 
                className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${filterType === 'assigned' ? 'btn-primary text-white' : 'btn-white border text-secondary bg-white'}`}
                style={{ fontSize: '0.75rem' }}
                onClick={() => setFilterType('assigned')}
              >
                📌 Assigned
              </button>
              <button 
                type="button" 
                className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${filterType === 'completed' ? 'btn-success text-white' : 'btn-white border text-secondary bg-white'}`}
                style={{ fontSize: '0.75rem' }}
                onClick={() => setFilterType('completed')}
              >
                ✅ Completed
              </button>
              <button 
                type="button" 
                className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${filterType === 'deleted' ? 'btn-danger text-white' : 'btn-white border text-secondary bg-white'}`}
                style={{ fontSize: '0.75rem' }}
                onClick={() => setFilterType('deleted')}
              >
                🗑️ Deleted
              </button>
            </div>
          </div>

          {/* History List Body */}
          <div className="modal-body p-3 p-md-4">
            <div className="d-flex flex-column gap-2.5" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {displayItems.map((item, idx) => {
                const titleLower = (item.title || '').toLowerCase();
                const msgLower = (item.message || '').toLowerCase();
                const isDeleted = item.isTaskDeleted || titleLower.includes('deleted') || msgLower.includes('deleted');
                const isCompleted = !isDeleted && (item.isTaskCompleted || item.isHodAlert || titleLower.includes('completed') || msgLower.includes('completed'));
                const isAssigned = !isDeleted && !isCompleted;

                return (
                  <div 
                    key={item.id || idx} 
                    className={`p-3 rounded-3 border transition-all ${
                      isDeleted 
                        ? 'bg-danger bg-opacity-10 border-danger border-opacity-25' 
                        : isCompleted 
                        ? 'bg-success bg-opacity-10 border-success border-opacity-25' 
                        : 'bg-primary bg-opacity-10 border-primary border-opacity-25'
                    }`}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1.5 flex-wrap">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-bold fs-6" style={{ color: '#0f172a' }}>{item.title}</span>
                        {item.staff && item.staff !== 'hod' && (
                          <span className="badge bg-white text-dark border rounded-pill px-2 py-0.5 small fw-semibold">
                            <i className="fa-solid fa-user me-1 text-primary"></i>{item.staff}
                          </span>
                        )}
                      </div>

                      {/* Status Tag */}
                      {isDeleted ? (
                        <span className="badge bg-danger rounded-pill px-2.5 py-1 text-white fw-bold shadow-sm" style={{ fontSize: '0.7rem' }}>
                          <i className="fa-solid fa-trash-can me-1"></i>Deleted
                        </span>
                      ) : isCompleted ? (
                        <span className="badge bg-success rounded-pill px-2.5 py-1 text-white fw-bold shadow-sm" style={{ fontSize: '0.7rem' }}>
                          <i className="fa-solid fa-check me-1"></i>Completed
                        </span>
                      ) : (
                        <span className="badge bg-primary rounded-pill px-2.5 py-1 text-white fw-semibold shadow-sm" style={{ fontSize: '0.7rem' }}>
                          📌 Assigned
                        </span>
                      )}
                    </div>

                    {/* Notification Description */}
                    <div className="fw-medium lh-sm mt-1" style={{ fontSize: '0.84rem', color: '#1e293b' }}>
                      {item.message}
                    </div>

                    {isAssigned && (item.whatsapp_url || item.sms_url) && (
                      <div className="d-flex gap-2 flex-wrap mt-2">
                        {item.whatsapp_url && <a href={item.whatsapp_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-success rounded-pill px-3">
                          <i className="fa-brands fa-whatsapp me-1"></i> WhatsApp
                        </a>}
                        {item.sms_url && <a href={item.sms_url} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                          <i className="fa-solid fa-comment-sms me-1"></i> SMS
                        </a>}
                      </div>
                    )}

                    {/* Footer Info with Timestamp */}
                    <div className="d-flex justify-content-between align-items-center mt-2 pt-1.5 border-top border-secondary border-opacity-15 small" style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      <span>
                        <i className="fa-regular fa-calendar me-1"></i>
                        {item.displayDate || 'Recent'}
                      </span>
                      <span>
                        <i className="fa-regular fa-clock me-1"></i>
                        {item.displayTime || item.time || 'N/A'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {displayItems.length === 0 && (
                <div className="text-center text-muted py-5">
                  <i className="fa-solid fa-clock-rotate-left fs-2 d-block mb-2 opacity-50"></i>
                  <p className="fw-semibold mb-1">No notification history records found</p>
                  <small className="opacity-75">All past tasks, assignments, and completions will be preserved here permanently.</small>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer border-0 p-3 pt-2">
            <button 
              type="button" 
              className="btn btn-secondary btn-sm rounded-pill px-4 fw-semibold"
              onClick={onClose}
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
