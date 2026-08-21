import React from 'react';
import { JiraBoard } from '../components/tasks/JiraBoard';
import { PersonalTaskManager } from '../components/tasks/PersonalTaskManager';
import { FacultyAcademicWorkspace } from '../components/academic/FacultyAcademicWorkspace';

export const Tasks = () => {
  return (
    <div>
      <section className="py-5" style={{ background: 'linear-gradient(135deg, #061E33 0%, #0A3D62 100%)', color: '#fff' }}>
        <div className="container text-center">
          <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
            <i className="fa-solid fa-list-check me-1"></i> Personal & Departmental Task System
          </span>
          <h1 className="fw-bold display-6 mb-2">Tasks & Operations Center</h1>
          <p className="text-white-50 mb-0">Manage individual assignments, lab tasks, and HOD Jira board workflows.</p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-12">
              <JiraBoard />
            </div>
            <div className="col-12">
              <FacultyAcademicWorkspace />
            </div>
            <div className="col-12 col-lg-8 mx-auto">
              <PersonalTaskManager />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
