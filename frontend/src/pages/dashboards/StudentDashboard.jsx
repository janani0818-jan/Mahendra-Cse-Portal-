import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { PersonalTaskManager } from '../../components/tasks/PersonalTaskManager';

export const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [marks, setMarks] = useState([]);
  const [marksLoading, setMarksLoading] = useState(true);

  useEffect(() => {
    const loadMarks = () => {
      api.get('/assessments/my-marks')
        .then(res => setMarks(res.data || []))
        .catch(console.error)
        .finally(() => setMarksLoading(false));
    };

    api.get('/dashboard/student').then(res => setData(res.data)).catch(console.error);
    loadMarks();
    const refreshTimer = setInterval(loadMarks, 10000);
    return () => clearInterval(refreshTimer);
  }, []);

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: '#0b132b' }}>
              STUDENT PORTAL
            </span>
            <h2 className="fw-bold text-dark display-6 m-0">Student Academic Dashboard</h2>
          </div>
        </div>

        {/* Quick Academic Metrics */}
        <div className="row g-4 mb-4">
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
              <span className="text-muted small">Attendance</span>
              <h3 className="fw-bold text-success mb-0">{data?.attendance_percentage || 92.4}%</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
              <span className="text-muted small">CGPA Score</span>
              <h3 className="fw-bold text-primary mb-0">{data?.student_info?.cgpa || '8.75'}</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
              <span className="text-muted small">Avg Assessment</span>
              <h3 className="fw-bold text-info mb-0">{data?.avg_assessment_score || 88}%</h3>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white text-center">
              <span className="text-muted small">Eligible Drives</span>
              <h3 className="fw-bold text-warning mb-0">{data?.eligible_drives || 6}</h3>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
          <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-1"><i className="fa-solid fa-square-poll-vertical text-primary me-2"></i>My Assessment Marks</h5>
              <small className="text-muted">Marks entered by your faculty appear here automatically after they are saved.</small>
            </div>
            <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">{marks.length} Records</span>
          </div>
          <div className="card-body p-0">
            {marksLoading ? (
              <div className="text-center py-5 text-muted"><i className="fa-solid fa-spinner fa-spin me-2"></i>Loading marks...</div>
            ) : marks.length === 0 ? (
              <div className="text-center py-5 text-muted">No assessment marks have been published for your account yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr><th className="ps-4">Subject</th><th>Assessment</th><th>Mark</th><th>Maximum</th><th>Percentage</th><th>Remarks</th></tr>
                  </thead>
                  <tbody>
                    {marks.map(mark => {
                      const pct = mark.max_marks ? ((Number(mark.marks_obtained || 0) / Number(mark.max_marks)) * 100).toFixed(1) : '0.0';
                      return (
                        <tr key={mark.id}>
                          <td className="ps-4 fw-semibold">{mark.subject_name}</td>
                          <td><span className="badge bg-primary-subtle text-primary rounded-pill">{mark.assessment_type}</span></td>
                          <td className="fw-bold">{mark.marks_obtained ?? '—'}</td>
                          <td>{mark.max_marks ?? '—'}</td>
                          <td>{mark.marks_obtained == null ? '—' : `${pct}%`}</td>
                          <td className="text-muted">{mark.remarks || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <PersonalTaskManager />

      </div>
    </div>
  );
};
