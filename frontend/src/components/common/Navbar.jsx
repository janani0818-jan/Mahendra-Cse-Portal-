import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { isStaffMatching } from '../tasks/JiraBoard';
import { NotificationHistoryModal, saveToNotificationHistory } from '../tasks/NotificationHistoryModal';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isYearOpen, setIsYearOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [liveToastNotif, setLiveToastNotif] = useState(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  // Smart Reveal Navbar on Scroll Up
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 20);

      // Always show when near the very top
      if (currentScrollY <= 60) {
        setIsVisible(true);
      } 
      // Reveal navbar instantly when scrolling UP by even 4px
      else if (lastScrollY - currentScrollY > 4) {
        setIsVisible(true);
      } 
      // Hide navbar when scrolling DOWN to maximize screen view
      else if (currentScrollY - lastScrollY > 4) {
        setIsVisible(false);
        setIsYearOpen(false);
        setIsNotifOpen(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHodUser = user?.role === 'HOD' || user?.username === 'hod' || (user?.full_name || '').toLowerCase().includes('stanly');

  const loadNotifications = () => {
    const saved = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    const currentTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
    if (!user) {
      setNotifications([]);
      return;
    }

    // Strictly filter notifications targeted ONLY to the currently logged in user
    const userTargetedNotifs = saved.filter((n) => {
      if (!n) return false;

      // HOD receives task completion alerts, task deleted alerts & HOD targeted alerts
      if (isHodUser) {
        return n.isHodAlert || n.staff === 'hod' || (n.title && (n.title.includes('Completed') || n.title.includes('Deleted')));
      }

      // Staff members receive task assignment notifications (exclude HOD alerts)
      if (n.isHodAlert || n.staff === 'hod' || (n.title && (n.title.includes('Completed') || n.title.includes('Deleted')))) return false;

      if (!n.staff) return false;
      if (!isStaffMatching(n.staff, user)) return false;

      // Ensure assignment notification only shows in active tray if matching active Todo/In Progress task exists
      if (n.isTaskAssigned) {
        if (currentTasks.length === 0) {
          // If task board is completely empty, clean up orphaned assignment notification
          return false;
        }
        if (n.taskTitle) {
          const titleLower = n.taskTitle.trim().toLowerCase();
          const taskExists = currentTasks.some(t => 
            (t.title || '').trim().toLowerCase() === titleLower && 
            isStaffMatching(t.assigned_to_id, user) &&
            t.status !== 'Completed' && !t.is_completed
          );
          if (!taskExists) {
            return false;
          }
        }
      }

      return true;
    });

    setNotifications(userTargetedNotifs);
  };

  useEffect(() => {
    loadNotifications();
    window.addEventListener('storage', loadNotifications);
    return () => window.removeEventListener('storage', loadNotifications);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const clearNotifications = (e) => {
    if (e) e.stopPropagation();
    if (!user) return;

    // Archive all current user's notifications to permanent history before clearing active tray
    notifications.forEach((n) => {
      if (n) {
        saveToNotificationHistory(n);
      }
    });

    const notifIdsToClear = new Set(notifications.map(n => n.id));
    const allSaved = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    const remaining = allSaved.filter(n => !notifIdsToClear.has(n.id));

    localStorage.setItem('cse_staff_notifications', JSON.stringify(remaining));
    setNotifications([]);
    window.dispatchEvent(new Event('storage'));
  };

  const clearSingleNotification = (e, notifId) => {
    e.stopPropagation(); // Prevent card click / navigation
    const targetNotif = notifications.find(n => n.id === notifId);
    if (targetNotif) {
      saveToNotificationHistory(targetNotif);
    }
    const allSaved = JSON.parse(localStorage.getItem('cse_staff_notifications') || '[]');
    const remaining = allSaved.filter(n => n.id !== notifId);
    localStorage.setItem('cse_staff_notifications', JSON.stringify(remaining));
    setNotifications(prev => prev.filter(n => n.id !== notifId));
    window.dispatchEvent(new Event('storage'));
  };

  // Determine user's specific dashboard URL based on role
  const getDashboardUrl = () => {
    if (!user?.role) return '/student-dashboard';
    const role = user.role.toLowerCase();
    if (role.includes('principal') || role.includes('dean') || role.includes('super admin')) {
      return '/principal-dashboard';
    }
    if (role.includes('hod') || role.includes('admin') || role.includes('placement')) {
      return '/hod-dashboard';
    }
    if (role.includes('faculty') || role.includes('staff') || role.includes('trainer')) {
      return '/tasks';
    }
    return '/student-dashboard';
  };

  const dashboardUrl = getDashboardUrl();

  // Automatically close Year & Notification dropdowns on route change
  useEffect(() => {
    setIsYearOpen(false);
    setIsNotifOpen(false);
  }, [location.pathname]);

  // Close dropdowns when clicking anywhere outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsYearOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (location.pathname === '/login') {
    return null;
  }

  const handleLogout = () => {
    setIsYearOpen(false);
    logout();
    navigate('/login');
  };

  const handleNavSection = (sectionId) => {
    setIsYearOpen(false);
    if (location.pathname !== '/home') {
      navigate('/home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Hide Navbar when logged in as student on their student profile page (/profile)
  const isStudent = user?.role === 'Student' || (user?.role || '').toLowerCase().includes('student');
  if (isStudent && location.pathname === '/profile') {
    return null;
  }

  return (
    <>
      <nav 
        className="navbar navbar-expand-xl navbar-dark py-1.5"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1050,
          backgroundColor: isScrolled ? '#051927fa' : '#051927e6',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: isScrolled ? '0 10px 30px rgba(0, 0, 0, 0.45)' : '0 2px 10px rgba(0, 0, 0, 0.2)',
          transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 0.35s cubic-bezier(0.165, 0.84, 0.44, 1), background-color 0.3s ease, box-shadow 0.3s ease'
        }}
      >
      <div className="container-fluid px-2 px-xl-3">
        
        {/* Full College Name Brand Header */}
        <Link className="navbar-brand d-flex align-items-center gap-2 me-1 me-xl-2" to="/home">
          <img 
            src="/mahendra-logo.png" 
            alt="Logo" 
            width="36" 
            height="36" 
            className="object-fit-contain bg-white rounded-circle p-1 flex-shrink-0" 
          />
          <div className="lh-sm text-nowrap">
            <span className="fw-bold text-white d-block" style={{ fontSize: '0.78rem', letterSpacing: '0.3px' }}>
              MAHENDRA INSTITUTE OF TECHNOLOGY
            </span>
            <span className="text-info fw-semibold" style={{ fontSize: '0.65rem', letterSpacing: '0.8px' }}>
              DEPT OF CSE
            </span>
          </div>
        </Link>
        
        <button className="navbar-toggler p-1 border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav align-items-center gap-0 gap-xxl-1">
            <li className="nav-item">
              <Link 
                className={`nav-link px-1 px-xxl-1.5 ${location.pathname === '/home' ? 'active text-info' : ''}`} 
                to="/home" 
                style={{ fontSize: '0.78rem' }}
                onClick={() => setIsYearOpen(false)}
              >
                <i className="fa-solid fa-house me-1"></i> Home
              </Link>
            </li>
            <li className="nav-item">
              <a className="nav-link px-1 px-xxl-1.5" href="#about" onClick={(e) => { e.preventDefault(); handleNavSection('about'); }} style={{ fontSize: '0.78rem' }}>
                <i className="fa-solid fa-building-columns me-1"></i> About CSE
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link px-1 px-xxl-1.5" href="#vision" onClick={(e) => { e.preventDefault(); handleNavSection('vision'); }} style={{ fontSize: '0.78rem' }}>
                <i className="fa-solid fa-eye me-1"></i> Vision & Mission
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link px-1 px-xxl-1.5" href="#programmes" onClick={(e) => { e.preventDefault(); handleNavSection('programmes'); }} style={{ fontSize: '0.78rem' }}>
                <i className="fa-solid fa-graduation-cap me-1"></i> Programmes
              </a>
            </li>
            
            {/* Year Dropdown with explicit React state */}
            <li className="nav-item dropdown position-relative" ref={dropdownRef}>
              <button 
                type="button"
                className={`nav-link dropdown-toggle btn border-0 bg-transparent px-1 px-xxl-1.5 ${location.pathname.startsWith('/year') ? 'active text-info' : ''}`} 
                onClick={() => setIsYearOpen(!isYearOpen)}
                style={{ fontSize: '0.78rem' }}
              >
                <i className="fa-solid fa-calendar-days me-1"></i> Year
              </button>
              <ul className={`dropdown-menu shadow-lg border-0 rounded-3 mt-1 ${isYearOpen ? 'show' : ''}`} style={{ position: 'absolute' }}>
                <li><Link className="dropdown-item py-2" to="/year/2" onClick={() => setIsYearOpen(false)}>2nd Year</Link></li>
                <li><Link className="dropdown-item py-2" to="/year/3" onClick={() => setIsYearOpen(false)}>3rd Year</Link></li>
                <li><Link className="dropdown-item py-2" to="/year/4" onClick={() => setIsYearOpen(false)}>4th Year</Link></li>
              </ul>
            </li>

            <li className="nav-item">
              <Link 
                className={`nav-link px-1 px-xxl-1.5 ${location.pathname === '/staff-directory' ? 'active text-info' : ''}`} 
                to="/staff-directory" 
                style={{ fontSize: '0.78rem' }}
                onClick={() => setIsYearOpen(false)}
              >
                <i className="fa-solid fa-users me-1"></i> CSE Staff
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-1 px-xxl-1.5 ${location.pathname === '/events' ? 'active text-info' : ''}`} to="/events" style={{ fontSize: '0.78rem' }} onClick={() => setIsYearOpen(false)}>
                <i className="fa-solid fa-calendar-check me-1"></i> Events
              </Link>
            </li>
            {!isStudent && (
              <li className="nav-item">
                <Link 
                  className={`nav-link px-1 px-xxl-1.5 ${location.pathname === '/tasks' ? 'active text-info' : ''}`} 
                  to="/tasks" 
                  style={{ fontSize: '0.78rem' }}
                  onClick={() => setIsYearOpen(false)}
                >
                  <i className="fa-solid fa-list-check me-1"></i> My Tasks
                </Link>
              </li>
            )}
            <li className="nav-item">
              <a className="nav-link px-1 px-xxl-1.5" href="#contact" onClick={(e) => { e.preventDefault(); handleNavSection('contact'); }} style={{ fontSize: '0.78rem' }}>
                <i className="fa-solid fa-envelope me-1"></i> Contact
              </a>
            </li>

            {/* Notification Bell Dropdown (Shows live task assignments from HOD - Hidden for Students) */}
            {isAuthenticated && !isStudent && (
              <li className="nav-item dropdown position-relative me-1" ref={notifRef}>
                <button 
                  type="button" 
                  className="btn btn-link text-white position-relative p-1.5 border-0 shadow-none"
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  title="View Notifications"
                >
                  <i className="fa-solid fa-bell fs-6"></i>
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="dropdown-menu dropdown-menu-end show shadow-lg border-0 rounded-4 p-3 mt-2 text-dark" style={{ width: '340px', position: 'absolute', right: 0, zIndex: 1050 }}>
                    <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                      <h6 className="fw-bold m-0 small text-dark"><i className="fa-solid fa-bell me-1.5 text-warning"></i> Notifications ({notifications.length})</h6>
                      {notifications.length > 0 && (
                        <button 
                          type="button"
                          className="btn btn-link btn-xs text-danger p-0 text-decoration-none fw-bold small d-flex align-items-center gap-1" 
                          style={{ fontSize: '0.74rem' }} 
                          onClick={clearNotifications}
                        >
                          <i className="fa-solid fa-trash-can"></i>
                          <span>Clear all</span>
                        </button>
                      )}
                    </div>

                    <div className="d-flex flex-column gap-2" style={{ maxHeight: '310px', overflowY: 'auto' }}>
                      {notifications.map((n) => {
                        const isTaskDeleted = n.isTaskDeleted || (n.title && n.title.toLowerCase().includes('deleted')) || (n.message && n.message.toLowerCase().includes('deleted'));
                        const isTaskCompleted = !isTaskDeleted && (n.isHodAlert || (n.title && n.title.toLowerCase().includes('completed')) || (n.message && n.message.toLowerCase().includes('completed')));
                        const isTaskAssigned = !isTaskCompleted && !isTaskDeleted && (n.isTaskAssigned || (n.title && n.title.toLowerCase().includes('task assigned')) || (n.message && n.message.toLowerCase().includes('assigned')));

                        return (
                          <div 
                            key={n.id} 
                            className={`p-2.5 rounded-3 border transition-hover position-relative ${
                              isTaskDeleted
                                ? 'bg-danger bg-opacity-10 border-danger border-opacity-30'
                                : isTaskCompleted 
                                ? 'bg-success bg-opacity-10 border-success border-opacity-30' 
                                : isTaskAssigned 
                                ? 'bg-primary bg-opacity-10 border-primary border-opacity-30' 
                                : 'bg-light border-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              setIsNotifOpen(false);
                              navigate('/tasks');
                            }}
                            title="Click to view in Tasks"
                          >
                            <div className="d-flex justify-content-between align-items-center gap-1 mb-1">
                              <span className="fw-bold" style={{ fontSize: '0.84rem', color: '#0f172a' }}>{n.title}</span>
                              <div className="d-flex align-items-center gap-1">
                                {isTaskDeleted ? (
                                  <span className="badge bg-danger rounded-pill px-2 py-0.5 text-white flex-shrink-0 fw-bold shadow-sm" style={{ fontSize: '0.66rem' }}>
                                    <i className="fa-solid fa-trash-can me-1"></i>Deleted
                                  </span>
                                ) : isTaskCompleted ? (
                                  <span className="badge bg-success rounded-pill px-2 py-0.5 text-white flex-shrink-0 fw-bold shadow-sm" style={{ fontSize: '0.66rem' }}>
                                    <i className="fa-solid fa-check me-1"></i>Completed
                                  </span>
                                ) : isTaskAssigned ? (
                                  <span className="badge bg-primary rounded-pill px-2 py-0.5 text-white flex-shrink-0 fw-semibold" style={{ fontSize: '0.66rem' }}>
                                    📌 Task Assigned
                                  </span>
                                ) : null}

                                {/* Individual Notification Clear (Dismiss) Button */}
                                <button 
                                  type="button" 
                                  className="btn btn-sm btn-link text-secondary p-0 ms-1 d-inline-flex align-items-center justify-content-center text-decoration-none"
                                  style={{ width: '22px', height: '22px', fontSize: '0.8rem', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.05)' }}
                                  onClick={(e) => clearSingleNotification(e, n.id)}
                                  title="Clear this notification"
                                >
                                  <i className="fa-solid fa-xmark"></i>
                                </button>
                              </div>
                            </div>
                            <div className="fw-medium lh-sm" style={{ fontSize: '0.82rem', color: '#1e293b' }}>{n.message}</div>
                            <div className="text-end mt-1.5 pt-1 border-top border-secondary border-opacity-15 fw-medium" style={{ fontSize: '0.68rem', color: '#475569' }}>
                              <i className="fa-regular fa-clock me-1 opacity-75"></i>{n.time}
                            </div>
                          </div>
                        );
                      })}

                      {notifications.length === 0 && (
                        <div className="text-center text-muted small py-3">
                          <i className="fa-regular fa-bell-slash d-block mb-1 fs-5 opacity-50"></i>
                          No new notifications
                        </div>
                      )}
                    </div>

                    {/* View Full History Footer */}
                    <div className="mt-2.5 pt-2 border-top text-center">
                      <button 
                        type="button" 
                        className="btn btn-link btn-xs text-primary p-0 text-decoration-none fw-bold small d-inline-flex align-items-center gap-1"
                        style={{ fontSize: '0.74rem' }}
                        onClick={() => {
                          setIsNotifOpen(false);
                          setShowHistoryModal(true);
                        }}
                      >
                        <i className="fa-solid fa-clock-rotate-left"></i>
                        <span>View Notification History</span>
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )}

            {/* Clickable Role Badge leading directly to User's Role Dashboard */}
            {user?.role && (
              <li className="nav-item ms-1 me-1">
                <Link 
                  to={dashboardUrl} 
                  className="badge bg-info text-dark text-decoration-none fw-bold px-2 py-1 shadow-sm" 
                  style={{ fontSize: '0.7rem' }}
                  title="Click to open My Dashboard"
                  onClick={() => setIsYearOpen(false)}
                >
                  <i className="fa-solid fa-gauge me-1"></i> {user.role}
                </Link>
              </li>
            )}
          
            {/* Clickable Profile Avatar Link (Only when authenticated) */}
            {isAuthenticated && (
              <li className="nav-item me-1">
                <Link to="/profile" className="d-flex align-items-center text-decoration-none" title="View My Profile" onClick={() => setIsYearOpen(false)}>
                  <img 
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200" 
                    alt="Profile" 
                    className="rounded-circle border border-2 border-info shadow-sm" 
                    width="30" 
                    height="30" 
                    style={{ objectFit: 'cover' }}
                  />
                </Link>
              </li>
            )}

            {/* Logout / Sign In Button */}
            <li className="nav-item ms-1">
              {isAuthenticated ? (
                <button 
                  onClick={handleLogout} 
                  className="btn btn-danger btn-sm px-2.5 py-1 rounded-pill fw-bold text-nowrap shadow-sm" 
                  style={{ fontSize: '0.76rem' }}
                >
                  <i className="fa-solid fa-right-from-bracket me-1"></i> Logout
                </button>
              ) : (
                <Link 
                  to="/login" 
                  className="btn btn-outline-info btn-sm px-2.5 py-1 rounded-pill fw-bold text-nowrap shadow-sm" 
                  style={{ fontSize: '0.76rem' }}
                  onClick={() => setIsYearOpen(false)}
                >
                  <i className="fa-solid fa-right-to-bracket me-1"></i> Sign In
                </Link>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
    {/* Spacer for non-hero pages so fixed navbar never overlaps top page headers */}
    {location.pathname !== '/' && location.pathname !== '/home' && (
      <div style={{ height: '62px' }} aria-hidden="true" />
    )}

    {/* Notification History Modal */}
    <NotificationHistoryModal 
      isOpen={showHistoryModal} 
      onClose={() => setShowHistoryModal(false)} 
      user={user} 
    />
  </>
  );
};
