import React from 'react';
import { useLocation } from 'react-router-dom';

export const Footer = () => {
  const location = useLocation();

  if (location.pathname === '/login') {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer 
      className="footer-main w-100 m-0 p-0 position-relative" 
      style={{ 
        background: 'linear-gradient(180deg, #C2DCF2 0%, #A3C9E8 100%)',
        borderTop: '1px solid #94A3B8',
        marginBottom: 0
      }}
    >
      {/* Richer Light Blue Footer Body */}
      <div className="container-fluid px-4 px-lg-5 py-4">
        <div className="row align-items-center justify-content-between g-3">
          
          {/* Left Column: Official Mahendra Institute of Technology Logo & Address */}
          <div className="col-12 col-md-6 col-lg-5">
            <div className="d-flex align-items-center gap-3 mb-2">
              <div 
                className="bg-white rounded-circle d-flex align-items-center justify-content-center p-1 shadow-sm flex-shrink-0 border"
                style={{ width: '48px', height: '48px', borderColor: '#94A3B8' }}
              >
                <img 
                  src="/mahendra-logo.png" 
                  alt="Mahendra Institute of Technology Logo" 
                  className="w-100 h-100 object-fit-contain" 
                />
              </div>
              <div>
                <h3 
                  className="fw-bold mb-0 fs-5" 
                  style={{ fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '0.5px', color: '#091E36' }}
                >
                  Mahendra
                </h3>
                <h5 className="fw-bold mb-0 small" style={{ fontSize: '0.85rem', color: '#033B6C' }}>
                  Institute of Technology
                </h5>
              </div>
            </div>

            <p className="small mb-1 lh-sm" style={{ fontSize: '0.8rem', maxWidth: '380px', color: '#1E293B' }}>
              <i className="fa-solid fa-location-dot me-1" style={{ color: '#033B6C' }}></i>
              Salem - Thiruchengode Highway, Mahendhirapuri,<br />
              Mallasamudram, Namakkal DT, Tamilnadu, India.
            </p>
            <p className="small mb-0" style={{ fontSize: '0.8rem', color: '#1E293B' }}>
              <i className="fa-solid fa-envelope me-1" style={{ color: '#033B6C' }}></i>
              HOD Email: <a href="mailto:hod.cse@mahendra.tech" className="text-decoration-none fw-bold" style={{ color: '#033B6C' }}>hod.cse@mahendra.tech</a>
            </p>
          </div>

          {/* Right Column: Original Blue Logo (100% Unaltered Blue Color + 100% Crystal Clear Word Visibility on Richer Blue) */}
          <div className="col-12 col-md-6 col-lg-5 text-start text-md-end">
            <div className="d-inline-flex flex-column align-items-center align-items-md-end">
              <img 
                src="/mahendra-institutions-logo.png" 
                alt="Mahendra Educational Institutions" 
                className="img-fluid"
                style={{ 
                  maxHeight: '125px', 
                  objectFit: 'contain',
                  marginTop: '-5px',
                  marginBottom: '-5px'
                }}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Compact Dark Navy Bottom Bar */}
      <div 
        className="py-3 px-4 px-lg-5 m-0 mb-0" 
        style={{ backgroundColor: '#0B192C' }}
      >
        <div className="container-fluid p-0 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
          
          {/* Social Icons (Left) */}
          <div className="d-flex align-items-center gap-1.5">
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-outline-light rounded-circle p-0 d-flex align-items-center justify-content-center" 
              style={{ width: '32px', height: '32px', fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.3)' }}
              title="Facebook"
            >
              <i className="fa-brands fa-facebook-f"></i>
            </a>
            <a 
              href="https://twitter.com" 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-outline-light rounded-circle p-0 d-flex align-items-center justify-content-center" 
              style={{ width: '32px', height: '32px', fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.3)' }}
              title="Twitter"
            >
              <i className="fa-brands fa-twitter"></i>
            </a>
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-outline-light rounded-circle p-0 d-flex align-items-center justify-content-center" 
              style={{ width: '32px', height: '32px', fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.3)' }}
              title="LinkedIn"
            >
              <i className="fa-brands fa-linkedin-in"></i>
            </a>
          </div>

          {/* Copyright Text (Center) */}
          <div className="text-center text-white-50 w-100" style={{ fontSize: '0.78rem' }}>
            &copy; 2026 <strong>Mahendra</strong>. All rights reserved | Department of Computer Science & Engineering
          </div>

        </div>
      </div>
    </footer>
  );
};
