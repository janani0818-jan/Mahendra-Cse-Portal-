import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Profile = () => {
  const { user } = useAuth();
  const roleKey = user?.role?.toLowerCase() || 'faculty';
  const username = user?.username || 'staff25';

  // Determine user's specific dashboard URL based on role
  const getDashboardUrl = () => {
    if (roleKey.includes('principal') || roleKey.includes('dean')) {
      return '/principal-dashboard';
    }
    if (roleKey.includes('hod') || roleKey.includes('admin')) {
      return '/hod-dashboard';
    }
    if (roleKey.includes('faculty') || roleKey.includes('staff') || roleKey.includes('trainer')) {
      return '/staff-dashboard';
    }
    return '/student-dashboard';
  };

  const dashboardUrl = getDashboardUrl();

  // Dynamic Profile Data Mapping based on role/user
  let name = user?.full_name || "Dr. Faculty Staff 25";
  let badge = "CSE Faculty";
  let subtitle = "Assistant Professor / Staff Member #25";
  let about = "Dedicated faculty member in the Department of Computer Science & Engineering, specializing in student training, laboratory mentorship, and modern software development practices.";
  let dept = "Computer Science & Engineering";
  let email = user?.email || `${username}@mahendra.tech`;
  let office = "CSE Block, First Floor, Room 108";
  let qual = "B.E., M.E., Ph.D.";
  let image = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400";
  let subjects = [
    { title: "Object Oriented Programming", desc: "Programming Lab" },
    { title: "Database Systems", desc: "Core Subject" }
  ];

  if (roleKey.includes('principal')) {
    name = "Dr. T. ELANGO";
    badge = "Principal";
    subtitle = "Principal & Head of Institution";
    about = "Dr. T. ELANGO serves as the Principal of Mahendra Institute of Technology. With over 28 years of distinguished service in engineering education, technical research, and academic governance, he has spearheaded institutional quality drives, NBA and NAAC 'A+' accreditations.";
    dept = "College Administration";
    email = "principal@mahendra.tech";
    office = "Administrative Block, Ground Floor, Room 101";
    qual = "B.E., M.E., Ph.D. (IIT Madras)";
    image = "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400";
    subjects = [
      { title: "Advanced Power Systems", desc: "Research & Specialization" },
      { title: "Engineering Leadership", desc: "Core Domain" }
    ];
  } else if (roleKey.includes('dean')) {
    name = "Dr. M. Rajvel";
    badge = "Dean of Academics";
    subtitle = "Dean of Academics & Higher Education";
    about = "Dr. M. Rajvel serves as the Dean of Academics at Mahendra Institute of Technology, bringing over 22 years of dedicated experience in academic administration and advanced electronics research.";
    dept = "Academics & Curriculum";
    email = "dean@mahendra.tech";
    office = "Academic Block, First Floor, Room 204";
    qual = "B.E., M.Tech., Ph.D. (IISc Bengaluru)";
    image = "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400";
    subjects = [
      { title: "Digital Signal Processing", desc: "Core Curriculum" },
      { title: "VLSI Design", desc: "Advanced Systems" }
    ];
  } else if (roleKey.includes('hod')) {
    name = "Dr. J. Stanly Jayaprakash";
    badge = "Head of CSE";
    subtitle = "Head of Computer Science & Engineering";
    about = "Dr. J. Stanly Jayaprakash leads the Department of Computer Science & Engineering at Mahendra Institute of Technology. With 19 years of academic and research expertise, focusing on AI-driven systems and student mentorship.";
    dept = "Computer Science & Engineering";
    email = "hod_cse@mahendra.tech";
    office = "CSE Block, first Floor";
    qual = "B.E., M.Tech., Ph.D. (NIT Trichy)";
    image = "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400";
  } else if (roleKey.includes('student')) {
    name = user?.full_name || "CSE Student User";
    badge = "CSE Student";
    subtitle = "B.E. Computer Science & Engineering";
    about = "Enthusiastic Computer Science & Engineering student at Mahendra Institute of Technology, actively involved in software development, data structures, laboratory experiments, and technical coursework.";
    dept = "Computer Science & Engineering";
    email = user?.email || `${username}@mahendra.tech`;
    office = "CSE Student Block";
    qual = "B.E. Computer Science & Engineering (Pursuing)";
    image = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400";
    subjects = [
      { title: "Database Systems", desc: "Core Subject & Lab" },
      { title: "Object Oriented Programming", desc: "Theory & Lab" },
      { title: "Data Structures & Algorithms", desc: "Core Engineering" },
      { title: "Machine Learning Technologies", desc: "Elective Course" }
    ];
  }

  return (
    <div>
      {/* Hero Banner Header */}
      <section 
        className="text-white pt-5 pb-5 position-relative" 
        style={{ 
          background: 'linear-gradient(135deg, #061E33 0%, #0A3D62 100%)',
          borderBottomLeftRadius: '40px',
          borderBottomRightRadius: '40px'
        }}
      >
        <div className="container">
          <div className="row align-items-center g-4">
            
            {/* Profile Picture */}
            <div className="col-12 col-md-4 text-center">
              <div 
                className="rounded-circle mx-auto overflow-hidden shadow-lg" 
                style={{ 
                  width: '190px', 
                  height: '190px', 
                  border: '6px solid #ffffff' 
                }}
              >
                <img 
                  src={image} 
                  alt={name} 
                  className="w-100 h-100" 
                  style={{ objectFit: 'cover' }} 
                />
              </div>
            </div>

            {/* Name & Quick Info */}
            <div className="col-12 col-md-8 text-center text-md-start">
              <span className="badge text-white px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: '#0b132b' }}>
                {badge}
              </span>
              <h1 className="fw-bold display-5 mb-1">{name}</h1>
              {!roleKey.includes('student') && (
                <p className="fs-5 text-white-50 mb-3">
                  <i className="fa-solid fa-graduation-cap me-2"></i> {subtitle}
                </p>
              )}
              
              {!roleKey.includes('student') && (
                <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-3">
                  <button 
                    onClick={() => alert('Resume download initiated.')} 
                    className="btn btn-light rounded-pill px-4 fw-bold shadow-sm" 
                    style={{ color: '#0b132b' }}
                  >
                    <i className="fa-solid fa-download me-2"></i> Download CV / Resume
                  </button>
                  <a href={`mailto:${email}`} className="btn btn-outline-light rounded-pill px-4 fw-bold">
                    <i className="fa-solid fa-envelope me-2"></i> Contact Me
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Main Profile Details */}
      <section className="py-5">
        <div className="container">
          <div className="row g-4">

            {/* Left Main Content Column */}
            <div className="col-12 col-lg-8">
              
              {/* About / Biography */}
              <div className="card bg-white border-0 rounded-4 shadow-sm p-4 mb-4">
                <h4 className="fw-bold mb-3" style={{ color: '#0b132b' }}>
                  <i className="fa-solid fa-user text-info me-2"></i> About Me
                </h4>
                <p className="text-secondary leading-relaxed mb-0">
                  {about}
                </p>
              </div>

              {/* Subjects Handling Card (Faculty Only) */}
              {!roleKey.includes('student') && (
                <div className="card bg-white border-0 rounded-4 shadow-sm p-4 mb-4">
                  <h4 className="fw-bold mb-3" style={{ color: '#0b132b' }}>
                    <i className="fa-solid fa-book-open text-info me-2"></i> Subjects Handling & Expertise
                  </h4>
                  <div className="row g-3">
                    {subjects.map((sub, idx) => (
                      <div key={idx} className="col-12 col-md-6">
                        <div className="p-3 bg-light rounded-3 border-start border-4 border-info">
                          <h6 className="fw-bold text-dark mb-1">{sub.title}</h6>
                          <span className="small text-muted">{sub.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right Column Sidebar */}
            <div className="col-12 col-lg-4">

              {/* Quick Specs Box */}
              <div className="card bg-white border-0 rounded-4 shadow-sm p-4 mb-4">
                <h5 className="fw-bold mb-3" style={{ color: '#0b132b' }}>
                  <i className="fa-solid fa-address-card text-info me-2"></i> {roleKey.includes('student') ? 'Student Info' : 'Faculty Info'}
                </h5>
                
                <div className="mb-3">
                  <small className="text-muted d-block">Department / Program</small>
                  <strong className="text-dark">{dept}</strong>
                </div>

                <div className="mb-3">
                  <small className="text-muted d-block">Official Email</small>
                  <strong className="text-dark">{email}</strong>
                </div>

                <div className="mb-0">
                  <small className="text-muted d-block">{roleKey.includes('student') ? 'Degree Program' : 'Academic Qualification'}</small>
                  <strong className="text-dark">{qual}</strong>
                </div>
              </div>

              {/* Back to Portal Button */}
              <Link 
                to="/home" 
                className="btn text-white rounded-pill fw-bold py-2.5 px-4 shadow-sm w-100 d-block text-center" 
                style={{ backgroundColor: '#0b132b' }}
              >
                <i className="fa-solid fa-arrow-left me-2"></i> Back to Portal
              </Link>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};
