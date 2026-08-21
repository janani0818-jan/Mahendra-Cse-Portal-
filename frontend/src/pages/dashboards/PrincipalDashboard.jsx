import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';

export const PrincipalDashboard = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.get('/dashboard/principal').then(res => setAnalytics(res.data)).catch(console.error);
  }, []);

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: '#0b132b' }}>
              INSTITUTION EXECUTIVE PORTAL
            </span>
            <h2 className="fw-bold text-dark display-6 m-0">Principal & Governance Dashboard</h2>
          </div>
          <div className="d-flex gap-2">
            <a href="/api/v1/reports/export/csv" className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-bold">
              <i className="fa-solid fa-file-csv me-1"></i> Export CSV Report
            </a>
            <a href="/api/v1/reports/export/pdf" className="btn btn-primary btn-sm rounded-pill px-3 fw-bold">
              <i className="fa-solid fa-file-pdf me-1"></i> Download PDF Summary
            </a>
          </div>
        </div>

        {/* Stats Row */}
        <div className="row g-4 mb-4">
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
              <div className="text-primary mb-2"><i className="fa-solid fa-graduation-cap fa-2x"></i></div>
              <h3 className="fw-bold mb-0 text-dark">{analytics?.overall_stats?.total_students || 360}</h3>
              <p className="text-muted small mb-0">Total CSE Enrolled Students</p>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
              <div className="text-success mb-2"><i className="fa-solid fa-briefcase fa-2x"></i></div>
              <h3 className="fw-bold mb-0 text-dark">{analytics?.overall_stats?.placement_percentage || 94.2}%</h3>
              <p className="text-muted small mb-0">Institutional Placement Rate</p>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
              <div className="text-info mb-2"><i className="fa-solid fa-users fa-2x"></i></div>
              <h3 className="fw-bold mb-0 text-dark">{analytics?.overall_stats?.total_faculty || 34}</h3>
              <p className="text-muted small mb-0">Active CSE Faculty Staff</p>
            </div>
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white text-center">
              <div className="text-warning mb-2"><i className="fa-solid fa-indian-rupee-sign fa-2x"></i></div>
              <h3 className="fw-bold mb-0 text-dark">{analytics?.overall_stats?.avg_package_lpa || 6.8} LPA</h3>
              <p className="text-muted small mb-0">Average Salary Package</p>
            </div>
          </div>
        </div>

        {/* Department Analytics Table */}
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h4 className="fw-bold mb-3 text-dark"><i className="fa-solid fa-chart-line text-primary me-2"></i> Department Performance Analytics</h4>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Department</th>
                  <th>Students</th>
                  <th>Placed</th>
                  <th>Pass %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(analytics?.department_analytics || [
                  { department: 'Computer Science & Engineering', students: 360, placed: 339, pass_percentage: 98.5 }
                ]).map((d, i) => (
                  <tr key={i}>
                    <td className="fw-bold text-dark">{d.department}</td>
                    <td>{d.students}</td>
                    <td><span className="badge bg-success px-3 py-1">{d.placed}</span></td>
                    <td><span className="fw-bold text-primary">{d.pass_percentage}%</span></td>
                    <td><span className="badge bg-light text-dark border">NBA Accredited</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
