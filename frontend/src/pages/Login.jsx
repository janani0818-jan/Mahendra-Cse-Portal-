import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const Login = () => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        login_id: loginId.trim(),
        password: password.trim()
      });

      const data = res.data;
      login(data.access_token, data);
      navigate(data.redirect_url || '/');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Invalid Login ID or Password!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="text-white d-flex align-items-center justify-content-center vh-100" 
      style={{ 
        background: "linear-gradient(rgba(6, 30, 51, 0.88), rgba(10, 61, 98, 0.88)), url('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1920') no-repeat center center fixed", 
        backgroundSize: 'cover' 
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-6 col-lg-4">
            <div className="card bg-white text-dark border-0 rounded-4 shadow-lg p-4 p-md-5">
              
              {/* Logo / Header */}
              <div className="text-center mb-4">
                <div className="mb-3 d-inline-flex align-items-center justify-content-center">
                  <img 
                    src="/mahendra-institutions-logo.png" 
                    alt="Mahendra Educational Institutions Logo" 
                    className="img-fluid"
                    style={{ maxHeight: '85px', width: 'auto', objectFit: 'contain' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const parent = e.target.parentElement;
                      if (parent && !parent.querySelector('i')) {
                        const icon = document.createElement('i');
                        icon.className = 'fa-solid fa-graduation-cap text-primary display-4';
                        parent.appendChild(icon);
                      }
                    }}
                  />
                </div>
                <h4 className="fw-bold mb-1" style={{ color: '#0b132b' }}>CSE Portal Login</h4>
                <p className="text-muted small mb-0">Mahendra Institute of Technology</p>
              </div>

              {errorMsg && (
                <div className="alert alert-danger py-2 small text-center mb-3 rounded-3" role="alert">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleLogin}>
                {/* Login ID Field */}
                <div className="mb-3">
                  <label className="form-label small fw-bold text-secondary">Login ID / Email</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-dark"><i className="fa-solid fa-user"></i></span>
                    <input 
                      type="text" 
                      className="form-control bg-light border-start-0 text-dark shadow-none" 
                      placeholder="Enter Login ID or Email"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="mb-4">
                  <label className="form-label small fw-bold text-secondary">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-dark"><i className="fa-solid fa-lock"></i></span>
                    <input 
                      type="password" 
                      className="form-control bg-light border-start-0 text-dark shadow-none" 
                      placeholder="Enter Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="d-grid">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn text-white fw-bold py-2 rounded-pill shadow-sm" 
                    style={{ backgroundColor: '#0b132b' }}
                  >
                    <i className="fa-solid fa-right-to-bracket me-2"></i> {loading ? 'Signing In...' : 'Sign In'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
