import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAnimations } from '../hooks/useAnimations';

export const Home = () => {
  useAnimations();
  const [activeTab, setActiveTab] = useState('ug');

  return (
    <div>
      {/* Hero Section */}
      <header 
        className="hero-section text-white position-relative" 
        style={{ 
         background: "linear-gradient(rgba(6, 30, 51, 0.45), rgba(10, 61, 98, 0.6)), url('/campus.jpg') center/cover no-repeat",
         backgroundAttachment: 'scroll'
        }}
      >
        <div className="container d-flex flex-column align-items-center justify-content-center text-center py-5" style={{ minHeight: '85vh' }}>
          <h1 className="display-4 fw-bold mb-3 w-100" style={{ textShadow: '0 4px 16px rgba(0, 0, 0, 0.75)' }}>
            Department of Computer Science & Engineering
          </h1>
          <p className="lead mb-4 col-lg-8 mx-auto text-white fw-semibold" style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.75)', opacity: 0.95 }}>
            Mahendra Institute of Technology - Pioneering transformative technical education, advanced artificial intelligence research, cloud computing labs, and high-impact career placements.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <a href="#about" className="btn-hero-primary">
              <i className="fa-solid fa-compass me-2"></i> Explore CSE Department
            </a>
            <Link to="/staff-directory" className="btn-hero-secondary">
              <i className="fa-solid fa-users me-2"></i> View CSE Faculty
            </Link>
          </div>
        </div>
      </header>

      {/* Leadership Profiles Section */}
      <section id="leadership" className="py-5 bg-light">
        <div className="container py-4">
          <div className="row g-4 justify-content-center">
            
            {/* Principal Card */}
            <div className="col-lg-4 col-md-6">
              <div className="card h-100 shadow-sm border-0 rounded-4 position-relative p-4 bg-white text-center transition-hover">
                <span className="position-absolute top-0 end-0 m-4 badge text-white px-3 py-2 rounded-pill fw-bold z-1" style={{ fontSize: '0.75rem', backgroundColor: '#0b132b' }}>
                  PRINCIPAL
                </span>
                <div className="card-body px-2 d-flex flex-column">
                  <div className="mb-4 mt-2">
                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" alt="Principal" className="rounded-circle border border-3 border-light shadow-sm" width="120" height="120" style={{ objectFit: 'cover' }} />
                  </div>
                  <h3 className="fw-bold mb-1 fs-4 text-dark">Dr. T. ELANGO</h3>
                  <p className="text-primary fw-medium small mb-3">Principal & Head of Institution</p>
                  <p className="text-muted small mb-4 px-2">A visionary academic leader driving research, innovation, and holistic student development across the institution.</p>
                  <div className="bg-light p-3 rounded-3 text-start small text-muted d-flex flex-column gap-2 mb-4">
                    <div><i className="fa-solid fa-graduation-cap text-primary me-2"></i> Ph.D. in Computer Science, IIT Bombay</div>
                    <div><i className="fa-solid fa-briefcase text-primary me-2"></i> 28 Years experience</div>
                    <div><i className="fa-solid fa-award text-primary me-2"></i> Senior Leadership</div>
                  </div>
                  <div className="mt-auto">
                    <Link to="/leadership/principal" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold w-100 text-decoration-none">View Profile</Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Dean Card */}
            <div className="col-lg-4 col-md-6">
              <div className="card h-100 shadow-sm border-0 rounded-4 position-relative p-4 bg-white text-center transition-hover">
                <span className="position-absolute top-0 end-0 m-4 badge text-white px-3 py-2 rounded-pill fw-bold z-1" style={{ fontSize: '0.75rem', backgroundColor: '#0b132b' }}>
                  DEAN
                </span>
                <div className="card-body px-2 d-flex flex-column">
                  <div className="mb-4 mt-2">
                    <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" alt="Dean" className="rounded-circle border border-3 border-light shadow-sm" width="120" height="120" style={{ objectFit: 'cover' }} />
                  </div>
                  <h3 className="fw-bold mb-1 fs-4 text-dark">Dr. M. Rajvel</h3>
                  <p className="text-primary fw-medium small mb-3">Dean of Academics</p>
                  <p className="text-muted small mb-4 px-2">Champions curriculum modernisation, faculty development, and interdisciplinary research collaborations.</p>
                  <div className="bg-light p-3 rounded-3 text-start small text-muted d-flex flex-column gap-2 mb-4">
                    <div><i className="fa-solid fa-graduation-cap text-primary me-2"></i> Ph.D. in Electronics, IISc Bengaluru</div>
                    <div><i className="fa-solid fa-briefcase text-primary me-2"></i> 22 Years experience</div>
                    <div><i className="fa-solid fa-award text-primary me-2"></i> Senior Leadership</div>
                  </div>
                  <div className="mt-auto">
                    <Link to="/leadership/dean" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold w-100 text-decoration-none">View Profile</Link>
                  </div>
                </div>
              </div>
            </div>

            {/* HOD Card */}
            <div className="col-lg-4 col-md-6">
              <div className="card h-100 shadow-sm border-0 rounded-4 position-relative p-4 bg-white text-center transition-hover">
                <span className="position-absolute top-0 end-0 m-4 badge text-white px-3 py-2 rounded-pill fw-bold z-1" style={{ fontSize: '0.75rem', backgroundColor: '#0b132b' }}>
                  HOD
                </span>
                <div className="card-body px-2 d-flex flex-column">
                  <div className="mb-4 mt-2">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80" alt="HOD" className="rounded-circle border border-3 border-light shadow-sm" width="120" height="120" style={{ objectFit: 'cover' }} />
                  </div>
                  <h3 className="fw-bold mb-1 fs-4 text-dark">Dr. J. Stanly Jayaprakash</h3>
                  <p className="text-primary fw-medium small mb-3">Head of Department (CSE)</p>
                  <p className="text-muted small mb-4 px-2">Leads the Computer Science & Engineering department with a focus on AI labs, systems research, and industry-aligned learning.</p>
                  <div className="bg-light p-3 rounded-3 text-start small text-muted d-flex flex-column gap-2 mb-4">
                    <div><i className="fa-solid fa-graduation-cap text-primary me-2"></i> Ph.D. in Artificial Intelligence, NIT Trichy</div>
                    <div><i className="fa-solid fa-briefcase text-primary me-2"></i> 20 Years experience</div>
                    <div><i className="fa-solid fa-award text-primary me-2"></i> Senior Leadership</div>
                  </div>
                  <div className="mt-auto">
                    <Link to="/leadership/hod" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold w-100 text-decoration-none">View Profile</Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* About CSE Section */}
      <section id="about" className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-primary">About the Department</h2>
            <p className="text-muted">Excellence in Computer Science & Engineering Education</p>
          </div>
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h4 className="fw-bold mb-3">Empowering Future Technologists</h4>
              <p className="text-muted">The Department of Computer Science & Engineering at Mahendra Institute of Technology offers cutting-edge curriculum focusing on software engineering, data science, artificial intelligence, cloud computing, and robust problem-solving frameworks.</p>
              <p className="text-muted">Equipped with state-of-the-art computer labs, experienced faculty, and industry-oriented training programs, the department prepares students to excel in top-tier multinational corporations and research organizations.</p>
            </div>
            <div className="col-lg-6">
              <div className="p-4 bg-light border rounded-4 shadow-sm">
                <ul className="list-unstyled mb-0 d-flex flex-column gap-3">
                  <li><i className="fa-solid fa-check-circle text-primary me-2"></i><strong> NBA Accredited</strong> Tier-I program structure</li>
                  <li><i className="fa-solid fa-check-circle text-primary me-2"></i><strong> NAAC 'A+' Grade</strong> institutional backing</li>
                  <li><i className="fa-solid fa-check-circle text-primary me-2"></i><strong> Active MoUs</strong> with AWS, IBM, and Oracle Academy</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section id="vision" className="py-5 bg-light">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-primary">VISION & MISSION</h2>
            <p className="text-muted">Guiding Principles of the CSE Department</p>
          </div>
          <div className="row g-4">
            <div className="col-md-6">
              <div className="card h-100 shadow-sm border-0 p-4 rounded-4 bg-white">
                <div className="card-body">
                  <div className="text-primary mb-3"><i className="fa-solid fa-eye fa-2x"></i></div>
                  <h4 className="fw-bold mb-3">VISION :</h4>
                  <p className="text-muted mb-0">To achieve high standards of quality education aligned with modern technological advancements, develop highly skilled computing professionals, foster leadership and research capabilities, and instill strong core values.</p>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card h-100 shadow-sm border-0 p-4 rounded-4 bg-white">
                <div className="card-body">
                  <div className="text-success mb-3"><i className="fa-solid fa-bullseye fa-2x"></i></div>
                  <h4 className="fw-bold mb-3">MISSION :</h4>
                  <ul className="text-muted ps-3 mb-0 d-flex flex-column gap-2">
                    <li>To deliver quality training focused on the design, analysis, and execution of computing systems.</li>
                    <li>To cultivate industry-ready, self-reliant graduates by building strong institutional and collaborative partnerships.</li>
                    <li>To build robust values through curricular and extracurricular engagement.</li>
                    <li>To inspire students toward higher education and research-driven initiatives.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Programmes Offered Section */}
      <section id="programmes" className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-primary">Programmes Offered</h2>
            <p className="text-muted">Undergraduate & Postgraduate Degree Streams</p>
          </div>

          <ul className="nav nav-pills justify-content-center mb-4 p-2 rounded-3" style={{ backgroundColor: '#3f1d5e' }}>
            <li className="nav-item">
              <button className={`nav-link fw-bold text-white px-5 py-2 ${activeTab === 'ug' ? 'active' : ''}`} onClick={() => setActiveTab('ug')}>UG</button>
            </li>
            <li className="nav-item">
              <button className={`nav-link fw-bold text-white px-5 py-2 ${activeTab === 'pg' ? 'active' : ''}`} onClick={() => setActiveTab('pg')}>PG</button>
            </li>
            <li className="nav-item">
              <button className={`nav-link fw-bold text-white px-5 py-2 ${activeTab === 'phd' ? 'active' : ''}`} onClick={() => setActiveTab('phd')}>Ph.D</button>
            </li>
          </ul>

          <div className="tab-content border rounded-4 shadow-sm p-4 bg-white">
            {activeTab === 'ug' && (
              <div>
                <div className="p-3 mb-4 rounded-3 fw-bold text-dark" style={{ backgroundColor: '#e6dbf8' }}>
                  B.E. - COMPUTER SCIENCE AND ENGINEERING
                </div>
                <div className="row g-4">
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Duration:</h6>
                    <p className="text-muted small">4 years (Regular) / 3 years (Lateral Entry)</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">No. of Semesters:</h6>
                    <p className="text-muted small">8 (Regular) / 6 (Lateral Entry)</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">No. of Seats:</h6>
                    <p className="text-muted small">Total - 360 (NRI Approval Status - Yes , PIO/FN/GULF quota/OCI Approval Status - Yes)</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Eligibility:</h6>
                    <p className="text-muted small">10,+2 system of education. Must have secured a pass in Physics, Chemistry and Mathematics in the qualifying examination</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Syllabus:</h6>
                    <div className="d-flex gap-2 flex-wrap">
                      <span className="badge bg-success px-3 py-2">2015</span>
                      <span className="badge bg-success px-3 py-2">2018</span>
                      <span className="badge bg-success px-3 py-2">Revised 2018</span>
                      <span className="badge bg-success px-3 py-2">2022</span>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Scope for Higher Studies:</h6>
                    <p className="text-muted small">M.E/M.Tech./M.S./M.B.A./Integrated Ph.D.</p>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'pg' && (
              <div>
                <div className="p-3 mb-4 rounded-3 fw-bold text-dark" style={{ backgroundColor: '#e6dbf8' }}>
                  M.E. - COMPUTER SCIENCE AND ENGINEERING
                </div>
                <div className="row g-4">
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Duration:</h6>
                    <p className="text-muted small">2 years</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">No. of Semesters:</h6>
                    <p className="text-muted small">4</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">No. of Seats:</h6>
                    <p className="text-muted small">Total - 24 (NRI Approval Status - Yes , PIO/FN/GULF quota/OCI Approval Status - Yes)</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Eligibility:</h6>
                    <p className="text-muted small">As per the Anna University and AICTE Norms.</p>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Syllabus:</h6>
                    <div className="d-flex gap-2 flex-wrap">
                      <span className="badge bg-success px-3 py-2">2018</span>
                      <span className="badge bg-success px-3 py-2">2021</span>
                      <span className="badge bg-success px-3 py-2">2024</span>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <h6 className="fw-bold text-dark">Scope for Higher Studies:</h6>
                    <p className="text-muted small">Ph.D.</p>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'phd' && (
              <div>
                <div className="p-3 mb-4 rounded-3 fw-bold text-dark" style={{ backgroundColor: '#e6dbf8' }}>
                  Ph.D. - FACULTY OF INFORMATION AND COMMUNICATION ENGINEERING
                </div>
                <div className="row g-4">
                  <div className="col-md-12">
                    <h6 className="fw-bold text-dark">Eligibility:</h6>
                    <p className="text-muted small">As per the Anna University and AICTE Norms.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-5 bg-light">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold text-primary">Get in Touch</h2>
            <p className="text-muted">Contact the Department of Computer Science & Engineering</p>
          </div>
          <div className="row g-4 justify-content-center">
            <div className="col-md-7">
              <div className="card shadow-sm border-0 p-4 rounded-4 bg-white">
                <div className="card-body">
                  <h4 className="fw-bold mb-4">Send Us a Message</h4>
                  <form onSubmit={(e) => { e.preventDefault(); alert('Message sent successfully!'); }}>
                    <div className="mb-3">
                      <label className="form-label">Your Name</label>
                      <input type="text" className="form-control" placeholder="Enter your name" required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-control" placeholder="name@example.com" required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Message</label>
                      <textarea className="form-control" rows={4} placeholder="Type your message here..." required></textarea>
                    </div>
                    <button type="submit" className="btn btn-primary w-100">Send Message</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
