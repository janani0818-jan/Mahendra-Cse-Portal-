import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { JiraBoard } from '../../components/tasks/JiraBoard';

export const HodDashboard = () => {
  const [hodData, setHodData] = useState(null);
  const [csvFile, setCsvFile] = useState(null);
  const [importStatus, setImportStatus] = useState('');

  useEffect(() => {
    api.get('/dashboard/hod').then(res => setHodData(res.data)).catch(console.error);
  }, []);

  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    const formData = new FormData();
    formData.append('file', csvFile);
    try {
      setImportStatus('Uploading & validating CSV data...');
      const res = await api.post('/assessments/import-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImportStatus(`Success! Imported ${res.data.success_count} records cleanly.`);
    } catch (err) {
      setImportStatus(`Error: ${err.response?.data?.detail || 'Import failed'}`);
    }
  };

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: '#0b132b' }}>
              DEPARTMENT MANAGEMENT
            </span>
            <h2 className="fw-bold text-dark display-6 m-0">HOD Operations Dashboard</h2>
          </div>
        </div>

        {/* Staff Live Status Monitor (Visible ONLY to HOD/Principal/Dean) */}
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h4 className="fw-bold mb-3 text-dark"><i className="fa-solid fa-user-clock text-info me-2"></i> Faculty Live Presence Monitor</h4>
          <div className="row g-3">
            {Object.entries(hodData?.faculty_status_count || { Active: 28, Away: 3, Busy: 2, Inactive: 1 }).map(([st, count]) => (
              <div key={st} className="col-6 col-md-3">
                <div className="p-3 bg-light rounded-3 text-center border">
                  <div className="fw-bold text-dark fs-4">{count}</div>
                  <span className={`badge rounded-pill text-capitalize ${st === 'Active' ? 'bg-success' : st === 'Busy' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                    {st}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Assessment CSV Import Tool */}
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h4 className="fw-bold mb-3 text-dark"><i className="fa-solid fa-file-csv text-primary me-2"></i> Assessment Marks CSV Importer</h4>
          <form onSubmit={handleCsvUpload} className="d-flex gap-3 align-items-center flex-wrap">
            <input 
              type="file" 
              accept=".csv" 
              className="form-control form-control-sm w-auto" 
              onChange={(e) => setCsvFile(e.target.files ? e.target.files[0] : null)}
              required 
            />
            <button type="submit" className="btn btn-sm text-white px-4 rounded-pill fw-bold" style={{ backgroundColor: '#0b132b' }}>
              <i className="fa-solid fa-upload me-1"></i> Upload & Import
            </button>
          </form>
          {importStatus && <div className="mt-2 text-info small fw-bold">{importStatus}</div>}
        </div>

        {/* Jira Kanban Board */}
        <JiraBoard />

      </div>
    </div>
  );
};
