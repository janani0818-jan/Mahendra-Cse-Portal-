import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';

import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Tasks } from './pages/Tasks';
import { Profile } from './pages/Profile';
import { StaffDirectory } from './pages/StaffDirectory';
import { FacultyDetailProfile } from './pages/FacultyDetailProfile';
import { LeadershipProfile } from './pages/LeadershipProfile';
import { YearStudents } from './pages/YearStudents';
import { Events } from './pages/Events';

import { PrincipalDashboard } from './pages/dashboards/PrincipalDashboard';
import { HodDashboard } from './pages/dashboards/HodDashboard';
import { StaffDashboard } from './pages/dashboards/StaffDashboard';
import { StudentDashboard } from './pages/dashboards/StudentDashboard';

import { useAuth } from './hooks/useAuth';

export const App = () => {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="d-flex flex-column min-vh-100 bg-light">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/staff-directory" element={<StaffDirectory />} />
              <Route path="/staff-profile/:staffId" element={<FacultyDetailProfile />} />
              <Route path="/leadership/:role" element={<LeadershipProfile />} />
              <Route path="/year/:yearNum" element={<YearStudents />} />
              <Route path="/events" element={<Events />} />

              {/* Protected Multi-Role Dashboards */}
              <Route 
                path="/principal-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['Principal', 'Dean', 'Super Admin']}>
                    <PrincipalDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/hod-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['HOD', 'Admin', 'Placement Officer']}>
                    <HodDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/staff-dashboard" 
                element={<ProtectedRoute allowedRoles={['Faculty', 'Trainer', 'Staff', 'HOD', 'Admin']}><StaffDashboard /></ProtectedRoute>} 
              />
              <Route 
                path="/student-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['Student']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
