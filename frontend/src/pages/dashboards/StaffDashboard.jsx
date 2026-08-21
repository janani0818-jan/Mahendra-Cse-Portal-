import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { PersonalTaskManager } from '../../components/tasks/PersonalTaskManager';
import { FacultyAcademicWorkspace } from '../../components/academic/FacultyAcademicWorkspace';

export const StaffDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard/staff').then(res => setData(res.data)).catch(console.error);
  }, []);

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: '#0b132b' }}>
              FACULTY PORTAL
            </span>
            <h2 className="fw-bold text-dark display-6 m-0">Faculty Workspace Dashboard</h2>
          </div>
        </div>

        {/* Assigned Classes */}
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h4 className="fw-bold mb-3 text-dark"><i className="fa-solid fa-chalkboard-user text-primary me-2"></i> Today's Allocated Classes</h4>
          <div className="row g-3">
            {(data?.assigned_classes || [
              { subject: 'CS8591 - Computer Networks', year: 3, section: 'A', students_count: 60 },
              { subject: 'CS8080 - Artificial Intelligence', year: 4, section: 'B', students_count: 58 }
            ]).map((cls, idx) => (
              <div key={idx} className="col-12 col-md-6">
                <div className="p-3 bg-light rounded-3 border">
                  <h5 className="fw-bold text-dark mb-1">{cls.subject}</h5>
                  <p className="text-muted small mb-0">Year {cls.year} | Section {cls.section} | Enrolled: {cls.students_count} Students</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <FacultyAcademicWorkspace />
        <PersonalTaskManager />

      </div>
    </div>
  );
};
