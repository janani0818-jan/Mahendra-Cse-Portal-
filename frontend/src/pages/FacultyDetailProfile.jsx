import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { isStaffMatching, isSameStaff } from '../components/tasks/JiraBoard';

const staffProfilesData = {
  1: { name: 'Dr. J. Stanly Jayaprakash', designation: 'Professor & Head of Department', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343901', email: 'stanly@mahendra.tech', subjectsHandled: ['Advanced Computing', 'Department Leadership'] },
  2: { name: 'Mr. R. Durairam', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343902', email: 'durairam.r@mahendra.tech', subjectsHandled: ['PCD', 'CN LAB'] },
  3: { name: 'Mr. K. Meiyalagan', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343903', email: 'meiyalagan.k@mahendra.tech', subjectsHandled: ['DSA LAB', 'DSA'] },
  4: { name: 'Mrs. P. Jayasutha', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343904', email: 'jayasutha.p@mahendra.tech', subjectsHandled: ['Software Engineering', 'OOPS'] },
  5: { name: 'Ms. G. Divyabharathi', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343905', email: 'divyabharathi.g@mahendra.tech', subjectsHandled: ['MLT', 'MLT LAB'] },
  6: { name: 'Mrs. M. Parvathi', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343906', email: 'parvathi.m@mahendra.tech', subjectsHandled: ['STA', 'MLT LAB'] },
  7: { name: 'Mrs. R. Sowmiya', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343907', email: 'sowmiya.r@mahendra.tech', subjectsHandled: ['DBMS', 'DBMS LAB'] },
  8: { name: 'Mr. C. Krishnan', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343908', email: 'krishnan.c@mahendra.tech', subjectsHandled: ['MLT', 'MLT LAB'] },
  9: { name: 'Mrs. M. Brindha', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343909', email: 'brindha.m@mahendra.tech', subjectsHandled: ['Web Technologies', 'UI Design'] },
  10: { name: 'Mrs. C.B. Mayuri', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343910', email: 'mayuri.cb@mahendra.tech', subjectsHandled: ['Python Programming', 'Problem Solving'] },
  11: { name: 'Mrs. E. Poongodi', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343911', email: 'poongodi.e@mahendra.tech', subjectsHandled: ['Computer Networks', 'OS'] },
  12: { name: 'Mrs. M.A. Yaazhini', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343912', email: 'yaazhini.ma@mahendra.tech', subjectsHandled: ['Compiler Design', 'TOC'] },
  13: { name: 'Mr. R. Ashok Kumar', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343913', email: 'ashokkumar.r@mahendra.tech', subjectsHandled: ['Cyber Security', 'Cryptography'] },
  14: { name: 'Mrs. A. Aruna', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343914', email: 'aruna.a@mahendra.tech', subjectsHandled: ['AI & ML', 'Data Analytics'] },
  15: { name: 'Mrs. I. Jenifer', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343915', email: 'jenifer.i@mahendra.tech', subjectsHandled: ['Mobile Computing', 'Android'] },
  16: { name: 'Mrs. B. Mythily', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343916', email: 'mythily.b@mahendra.tech', subjectsHandled: ['Software Testing', 'QA'] },
  17: { name: 'Mr. N. Sankar', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343917', email: 'sankar.n@mahendra.tech', subjectsHandled: ['Distributed Systems', 'Cloud'] },
  18: { name: 'Ms. R. Jeevadharshini', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343918', email: 'jeevadharshini.r@mahendra.tech', subjectsHandled: ['C Programming', 'Data Structures'] },
  19: { name: 'Mr. M. Vignesh', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343919', email: 'vignesh.m@mahendra.tech', subjectsHandled: ['Java Programming', 'OOP'] },
  20: { name: 'Mr. A. Mohanasundaram', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343920', email: 'mohanasundaram.a@mahendra.tech', subjectsHandled: ['Computer Architecture', 'Microprocessors'] },
  21: { name: 'Mrs. P. Banupriya', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343921', email: 'banupriya.p@mahendra.tech', subjectsHandled: ['Big Data', 'Hadoop'] },
  22: { name: 'Mrs. G. Deepa', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343922', email: 'deepa.g@mahendra.tech', subjectsHandled: ['Web Security', 'Ethical Hacking'] },
  23: { name: 'Mr. Tamizharasan', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343923', email: 'tamizharasan@mahendra.tech', subjectsHandled: ['Operating Systems', 'Linux'] },
  24: { name: 'Mrs. P. Thangam', designation: 'Lecturer', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343924', email: 'thangam.p@mahendra.tech', subjectsHandled: ['Basic C', 'IT Essentials'] },
  25: { name: 'Mrs. M. Gokila', designation: 'Assistant Professor', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343925', email: 'gokila.m@mahendra.tech', subjectsHandled: ['Embedded Systems', 'IoT'] },
  26: { name: 'Ms. P. Ramya', designation: 'Lecturer', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343926', email: 'ramya.p@mahendra.tech', subjectsHandled: ['Digital Logic', 'COA'] },
  27: { name: 'Ms. V. Anitha', designation: 'Lecturer', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343927', email: 'anitha.v@mahendra.tech', subjectsHandled: ['Python Lab', 'Problem Solving'] },
  28: { name: 'Ms. M. Sivadharshini', designation: 'Lecturer', dept: 'Computer Science & Engineering', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', aicteId: '1-3224343928', email: 'sivadharshini.m@mahendra.tech', subjectsHandled: ['Data Structures Lab', 'C Lab'] }
};

const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

// Default Teaching Schedule Template
const defaultScheduleTemplate = {
  'Monday': ['-', 'PCD', '-', 'PCD', '-', '-', '-'],
  'Tuesday': ['PCD', '-', '-', 'CN LAB', 'CN LAB', 'CN LAB', '-'],
  'Wednesday': ['-', '-', 'PCD', '-', '-', '-', '-'],
  'Thursday': ['CN LAB', 'CN LAB', 'CN LAB', '-', 'PCD', '-', '-'],
  'Friday': ['3D (Theory)', '3D (Theory)', '-', '-', '2A (Core)', '-', '-']
};

export const FacultyDetailProfile = () => {
  const { staffId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [staffId]);

  const numericId = parseInt(staffId || '1', 10);
  const currentProfile = staffProfilesData[numericId] || staffProfilesData[1];

  // Schedule state with localStorage persistence
  const [schedules, setSchedules] = useState(() => {
    const storageKey = `cse_staff_timetable_${numericId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return defaultScheduleTemplate;
  });

  // Fetch updated timetable from backend database on mount
  useEffect(() => {
    const fetchTimetableFromDb = async () => {
      try {
        const res = await api.get(`/timetable/${numericId}`);
        if (res.data && res.data.schedule_json) {
          setSchedules(res.data.schedule_json);
          localStorage.setItem(`cse_staff_timetable_${numericId}`, JSON.stringify(res.data.schedule_json));
        }
      } catch (err) {}
    };

    fetchTimetableFromDb();
  }, [numericId]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editCell, setEditCell] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showStaffTasksModal, setShowStaffTasksModal] = useState(false);

  const handleCellClick = (day, pIdx) => {
    if (!isEditMode) return;
    const currentVal = (schedules[day] || [])[pIdx] || '-';
    setEditCell({ day, pIdx, val: currentVal });
  };

  const handleSaveCell = async () => {
    if (!editCell) return;
    setIsSaving(true);
    const { day, pIdx, val } = editCell;
    const newVal = val.trim() || '-';

    const updated = {
      ...schedules,
      [day]: schedules[day].map((slot, idx) => (idx === pIdx ? newVal : slot))
    };

    setSchedules(updated);
    localStorage.setItem(`cse_staff_timetable_${numericId}`, JSON.stringify(updated));
    setEditCell(null);

    // Save to backend database API
    try {
      await api.put(`/timetable/${numericId}`, {
        staff_id: numericId,
        staff_name: currentProfile.name,
        schedule_json: updated
      });
      setIsEditMode(false);
    } catch (err) {
      alert("Failed to save to database. Please make sure backend server is running.");
    } finally {
      setIsSaving(false);
    }
  };

  // Leadership / Admin Role Check (HOD, Dean, Principal, Admin ONLY - Strictly exclude staff)
  const uRole = (user?.role || '').toLowerCase();
  const isStaffOrStudent = uRole.includes('faculty') || uRole.includes('staff') || uRole.includes('trainer') || uRole.includes('student');

  const isAuthorizedLeader = !isStaffOrStudent && (
    uRole.includes('hod') || 
    uRole.includes('dean') || 
    uRole.includes('principal') || 
    uRole.includes('admin') || 
    user?.username === 'hod' || 
    user?.username === 'dean' || 
    user?.username === 'principal' || 
    user?.username === 'admin' ||
    (user?.full_name || '').toLowerCase().includes('stanly') ||
    (user?.full_name || '').toLowerCase().includes('elango') ||
    (user?.full_name || '').toLowerCase().includes('arun')
  );

  // Retrieve tasks assigned to this staff member from department tasks
  const allDepartmentTasks = JSON.parse(localStorage.getItem('cse_department_jira_tasks') || '[]');
  const profileStaffTasks = allDepartmentTasks.filter(t => {
    if (!t || !t.assigned_to_id || t.assigned_to_id === 'Self' || t.isPersonal) return false;
    return isSameStaff(t.assigned_to_id, currentProfile.name) || isStaffMatching(t.assigned_to_id, { full_name: currentProfile.name, username: currentProfile.name });
  });

  const handleViewTasksClick = () => {
    navigate(`/tasks?staff=${encodeURIComponent(currentProfile.name)}`);
  };

  return (
    <div className="py-4 bg-light min-vh-100">
      <div className="container">
        
        {/* Top Header Navigation Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4 bg-white p-3.5 rounded-4 shadow-sm flex-wrap gap-2 border">
          <div className="d-flex align-items-center gap-3">
            <div className="p-2.5 rounded-3 text-white d-flex align-items-center justify-content-center shadow-sm" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 10%)', width: '42px', height: '42px' }}>
              <i className="fa-solid fa-book-open-reader fs-5"></i>
            </div>
            <div>
              <h5 className="fw-bold text-dark mb-0">Faculty Professional Record</h5>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {isAuthorizedLeader && (
              <button 
                type="button" 
                onClick={handleViewTasksClick} 
                className="btn btn-primary btn-sm rounded-pill fw-semibold px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2"
              >
                <i className="fa-solid fa-list-check"></i> View Tasks ({profileStaffTasks.length})
              </button>
            )}

            <Link 
              to="/staff-directory" 
              className="btn btn-outline-dark btn-sm rounded-pill fw-semibold px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2"
            >
              <i className="fa-solid fa-arrow-left"></i> Back to Directory
            </Link>
          </div>
        </div>

        <div className="row g-4">
          
          {/* Left Column: Photo, Details & Teaching Timetable Widget */}
          <div className="col-12 col-lg-4">
            
            {/* Staff Card 1: Faculty Profile Card */}
            <div className="card shadow-sm border-0 rounded-4 bg-white overflow-hidden mb-4">
              {/* Campus.jpg Background Header */}
              <div className="p-4 text-white text-center position-relative" style={{ background: "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.65)), url('/campus.jpg') center/cover no-repeat" }}>
                <div 
                  className="mb-3 mx-auto shadow-lg rounded-circle" 
                  style={{ width: '120px', height: '120px', overflow: 'hidden' }}
                >
                  <img 
                    src={currentProfile.image} 
                    alt={currentProfile.name} 
                    className="w-100 h-100 rounded-circle" 
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                
                <h4 className="fw-bold mb-1" style={{ color: '#ffffff' }}>{currentProfile.name}</h4>
                <div className="fw-semibold mb-1" style={{ color: '#ffffff', fontSize: '0.95rem' }}>
                  {currentProfile.designation}
                </div>
              </div>

              <div className="p-4 bg-white">
                <div className="d-flex flex-column gap-2.5 small text-secondary">
                  <div className="d-flex align-items-center gap-2">
                    <i className="fa-solid fa-id-badge text-primary" style={{ width: '20px' }}></i>
                    <span><strong>AICTE ID:</strong> {currentProfile.aicteId}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 text-break">
                    <i className="fa-solid fa-envelope text-primary" style={{ width: '20px' }}></i>
                    <span><strong>Email:</strong> {currentProfile.email}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-top">
                  <span className="fw-bold text-dark small d-block mb-2">Assigned Courses & Labs:</span>
                  <div className="d-flex flex-wrap gap-1.5">
                    {currentProfile.subjectsHandled.map((sub, idx) => {
                      const cleanSub = sub.replace(/\s*\(.*?\)/g, '').trim();
                      return (
                        <span key={idx} className="badge bg-light text-dark border rounded-3 px-2.5 py-1.5 small font-monospace">
                          <i className="fa-solid fa-book text-primary me-1"></i> {cleanSub}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Staff Card 2: Individual Teaching Workload Timetable Widget */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-3.5 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="p-2 rounded-3 text-white d-inline-flex align-items-center justify-content-center shadow-sm" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)', width: '34px', height: '34px' }}>
                    <i className="fa-solid fa-calendar-week" style={{ fontSize: '0.85rem' }}></i>
                  </span>
                  <div>
                    <h6 className="fw-bold text-dark mb-0 fs-6">Teaching Timetable</h6>
                    <span className="text-muted small" style={{ fontSize: '0.72rem' }}>Weekly Class Schedule</span>
                  </div>
                </div>

                {/* Edit Button */}
                {user?.role !== 'Student' && user?.canEditTimetable !== false && (
                  <button 
                    type="button" 
                    className={`btn btn-sm rounded-pill px-3 py-1 fw-bold ${isEditMode ? 'btn-danger shadow-sm' : 'btn-outline-primary'}`}
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => setIsEditMode(!isEditMode)}
                  >
                    <i className={`fa-solid ${isEditMode ? 'fa-xmark' : 'fa-pen-to-square'} me-1`}></i>
                    {isEditMode ? 'Close Edit' : 'Edit'}
                  </button>
                )}
              </div>

              {isEditMode && (
                <div className="alert alert-warning py-1.5 px-2.5 mb-2.5 rounded-3 text-center small fw-bold text-dark" style={{ fontSize: '0.72rem' }}>
                  <i className="fa-solid fa-hand-pointer me-1 text-primary"></i> Click any period cell to edit class
                </div>
              )}

              <div className="table-responsive">
                <table className="table table-bordered align-middle text-center mb-0 small">
                  <thead className="text-white" style={{ backgroundColor: '#0b132b' }}>
                    <tr style={{ fontSize: '0.7rem' }}>
                      <th style={{ width: '55px' }}>Day</th>
                      <th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>P5</th><th>P6</th><th>P7</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daysList.map((dayName) => {
                      const dayRow = schedules[dayName] || ['-', '-', '-', '-', '-', '-', '-'];
                      return (
                        <tr key={dayName}>
                          <td className="fw-bold bg-light text-dark" style={{ fontSize: '0.7rem', padding: '6px 2px' }}>
                            {dayName.slice(0, 3)}
                          </td>
                          {dayRow.map((slot, pIdx) => {
                            const isOccupied = slot !== '-';
                            return (
                              <td 
                                key={pIdx} 
                                onClick={() => handleCellClick(dayName, pIdx)}
                                className={`align-middle ${isOccupied ? 'fw-bold text-primary bg-primary bg-opacity-10' : 'text-muted'} ${isEditMode ? 'border-primary cursor-pointer hover-bg-light position-relative' : ''}`}
                                style={{ fontSize: '0.65rem', padding: '6px 2px', cursor: isEditMode ? 'pointer' : 'default' }}
                                title={isEditMode ? `Click to edit ${dayName} P${pIdx + 1}` : slot}
                              >
                                {slot}
                                {isEditMode && (
                                  <i className="fa-solid fa-pen text-primary ms-0.5" style={{ fontSize: '0.55rem', opacity: 0.7 }}></i>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Section: Professional Portfolio Cards (Clean Enterprise Architecture) */}
          <div className="col-12 col-lg-8">
            
            {/* 1. Professional Experience */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-briefcase text-primary fs-5"></i> Professional Experience
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Experience Type</th>
                      <th>Organization</th>
                      <th className="text-center">From</th>
                      <th className="text-center">To</th>
                      <th>Total Experience</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-semibold">Engineering</td>
                      <td>Mahendra Institute of Technology</td>
                      <td className="text-center font-monospace">27.04.2006</td>
                      <td className="text-center font-monospace">02.08.2026</td>
                      <td><span className="badge bg-success bg-opacity-10 text-success fw-bold px-2.5 py-1">20 Year(s) & 3 Month(s)</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Academic Credentials */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-graduation-cap text-success fs-5"></i> Academic Credentials
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Degree</th>
                      <th>Specialization</th>
                      <th>Institute</th>
                      <th>University</th>
                      <th className="text-center">Year</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span className="badge bg-primary rounded-pill px-2.5 py-1">M.E.</span></td>
                      <td className="fw-semibold">Computer Science & Engineering</td>
                      <td>Mahendra Institute of Technology</td>
                      <td>Anna University, Chennai</td>
                      <td className="text-center font-monospace font-bold">2015</td>
                    </tr>
                    <tr>
                      <td><span className="badge bg-dark rounded-pill px-2.5 py-1">Ph.D.</span></td>
                      <td className="fw-semibold">Information & Communication Engineering</td>
                      <td>Mahendra Institute of Technology</td>
                      <td>Anna University, Chennai</td>
                      <td className="text-center font-monospace font-bold">2021</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. Areas of Expertise */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-layer-group text-info fs-5"></i> Areas of Expertise & Research
                </h6>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-2 flex-grow-1">
                  <i className="fa-solid fa-database text-primary fs-5"></i>
                  <div>
                    <span className="fw-bold text-dark d-block">Database Systems</span>
                    <small className="text-muted">Core Specialization</small>
                  </div>
                </div>

                <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-2 flex-grow-1">
                  <i className="fa-solid fa-cloud text-info fs-5"></i>
                  <div>
                    <span className="fw-bold text-dark d-block">Cloud Computing</span>
                    <small className="text-muted">Advanced Infrastructure</small>
                  </div>
                </div>

                <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-2 flex-grow-1">
                  <i className="fa-solid fa-chart-pie text-success fs-5"></i>
                  <div>
                    <span className="fw-bold text-dark d-block">Big Data Analytics</span>
                    <small className="text-muted">Data Engineering</small>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Journal Publications */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-newspaper text-warning fs-5"></i> Journal Publications
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '60px' }}>S.No.</th>
                      <th>Publication Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-center font-monospace fw-bold">1</td>
                      <td>Research Publication Details 1...</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5. National/International Conferences */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-users-rectangle text-danger fs-5"></i> National / International Conferences
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '60px' }}>S.No.</th>
                      <th>Conference Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-center font-monospace fw-bold">1</td>
                      <td>Conference Details 1...</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 6. Patents */}
            <div className="card shadow-sm border-0 rounded-4 bg-white p-4 mb-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <h6 className="fw-bold text-dark mb-0 fs-6 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-lightbulb text-secondary fs-5"></i> Patents & Intellectual Property
                </h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>S.No.</th>
                      <th>Title</th>
                      <th>Date</th>
                      <th>Reg. No.</th>
                      <th>Status</th>
                      <th>Level</th>
                      <th>Funding Agency</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-center font-monospace fw-bold">1</td>
                      <td className="fw-semibold">Sample Patent Title</td>
                      <td className="text-center font-monospace">01/01/2026</td>
                      <td className="font-monospace">REG-2026-001</td>
                      <td><span className="badge bg-success rounded-pill px-2.5 py-1">Published</span></td>
                      <td>National</td>
                      <td>DST / Institution</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Edit Staff Slot Modal Window */}
      {editCell && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header bg-dark text-white rounded-top-4 py-2.5 px-3">
                <h6 className="modal-title fw-bold fs-6">
                  <i className="fa-solid fa-database me-1.5 text-primary"></i>
                  Edit Slot — {editCell.day} P{editCell.pIdx + 1}
                </h6>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setEditCell(null)}
                  disabled={isSaving}
                ></button>
              </div>

              <div className="modal-body p-3">
                <div className="mb-1">
                  <label className="form-label fw-bold small text-muted mb-1">Class & Subject Code</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm rounded-3 fw-bold text-primary"
                    placeholder="e.g. 3A (PCD) or -"
                    value={editCell.val}
                    onChange={(e) => setEditCell({ ...editCell, val: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer bg-light rounded-bottom-4 py-2 px-3">
                <button 
                  type="button" 
                  className="btn btn-outline-secondary btn-sm rounded-pill px-3" 
                  onClick={() => setEditCell(null)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary btn-sm rounded-pill px-3 fw-bold shadow-sm" 
                  onClick={handleSaveCell}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-floppy-disk me-1"></i> Save 
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Staff Tasks Modal (Publicly visible to students, faculty & guests) */}
      {showStaffTasksModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg text-dark">
              <div className="modal-header text-white rounded-top-4 py-3 px-4" style={{ backgroundColor: '#0b132b' }}>
                <h5 className="modal-title fw-bold fs-6 m-0 d-flex align-items-center gap-2">
                  <i className="fa-solid fa-clipboard-list text-info"></i>
                  {currentProfile.name}'s Department Tasks & Status
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowStaffTasksModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <p className="small text-muted mb-3">
                  Public departmental task record for <strong>{currentProfile.name}</strong> ({currentProfile.designation}).
                </p>

                {profileStaffTasks.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {profileStaffTasks.map((t, idx) => {
                      const isDone = t.status === 'Completed' || t.is_completed;
                      return (
                        <div key={idx} className="p-3 bg-light rounded-3 border d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-bold text-dark">{t.title}</div>
                            {isDone && (
                              <span className="text-success small d-block mt-1" style={{ fontSize: '0.72rem' }}>
                                <i className="fa-regular fa-clock me-1"></i> Completed: {t.completed_at || 'Just Now'}
                              </span>
                            )}
                          </div>
                          <span className={`badge rounded-pill px-3 py-1.5 ${isDone ? 'bg-success' : t.status === 'In Progress' ? 'bg-primary' : 'bg-secondary'}`}>
                            {t.status || 'Todo'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted small">
                    <i className="fa-solid fa-folder-open d-block fs-3 mb-2 opacity-50"></i>
                    No active tasks assigned to {currentProfile.name}.
                  </div>
                )}
              </div>

              <div className="modal-footer bg-light rounded-bottom-4 py-2 px-3">
                <button 
                  type="button" 
                  className="btn btn-dark btn-sm rounded-pill px-4" 
                  onClick={() => setShowStaffTasksModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
