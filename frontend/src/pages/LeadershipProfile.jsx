import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const profiles = {
  principal: {
    name: "Dr. T. ELANGO",
    title: "Principal & Head of Institution",
    qualification: "B.E., M.E., Ph.D. (IIT Bombay)",
    experience: "28 Years in Academic Leadership",
    spec: "AI & Distributed Systems",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    bio: "Dr. T. ELANGO serves as the Principal of Mahendra Institute of Technology. With over 28 years of distinguished service in engineering education, technical research, and academic governance, he has spearheaded institutional quality drives, NBA and NAAC 'A+' accreditations, autonomous curriculum modernization, and industry-partnered research centers."
  },
  dean: {
    name: "Dr. M. Rajvel",
    title: "Dean of Academics",
    qualification: "B.E., M.E., Ph.D. (IISc Bengaluru)",
    experience: "22 Years in Higher Education",
    spec: "Curriculum Engineering & Research",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
    bio: "Dr. M. Rajvel champions curriculum modernization, interdisciplinary research, and academic quality assurances across undergraduate and postgraduate degree streams."
  },
  hod: {
    name: "Dr. J. Stanly Jayaprakash",
    title: "Head of Department (CSE)",
    qualification: "B.E., M.E., Ph.D.",
    experience: "20 Years in Computer Science & Engineering",
    spec: "Artificial Intelligence & Systems",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    bio: "Dr. J. Stanly Jayaprakash leads the Computer Science and Engineering Department with a strong focus on AI labs, placement training programs, autonomous curriculum development, and industry MoUs."
  }
};

export const LeadershipProfile = () => {
  const { role } = useParams();
  const p = profiles[role || 'principal'] || profiles.principal;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [role]);

  return (
    <section className="py-5 bg-light">
      <div className="container">

        {/* Top Action Header with Back to Portal Button linking to #leadership */}
        <div className="d-flex justify-content-end align-items-center mb-4 bg-white p-3 rounded-4 shadow-sm">
          <Link 
            to="/#leadership" 
            className="btn text-white rounded-pill fw-bold px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2"
            style={{ backgroundColor: '#0b132b' }}
          >
            <i className="fa-solid fa-arrow-left"></i> Back to Portal
          </Link>
        </div>

        <div className="row g-4">
          
          {/* Left Column: Photo & Details Card */}
          <div className="col-12 col-lg-4">
            <div className="card bg-white border-0 rounded-4 shadow-sm text-center p-4">
              <img 
                src={p.image} 
                alt={p.name} 
                className="img-fluid rounded-4 shadow mb-3" 
                style={{ maxHeight: '300px', objectFit: 'cover', width: '100%' }} 
              />
              <h4 className="fw-bold text-dark mb-1">{p.name}</h4>
              <p className="fw-semibold text-primary mb-3">{p.title}</p>
            </div>
          </div>

          {/* Right Column: Bio & Qualifications */}
          <div className="col-12 col-lg-8">
            <div className="card bg-white border-0 rounded-4 shadow-sm p-4 p-md-5">
              <h2 className="display-6 fw-bold text-dark mb-2">{p.name}</h2>
              <div className="fs-5 fw-semibold mb-4 text-primary">
                <i className="fa-solid fa-user-tie me-2"></i> {p.title}
              </div>

              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="small fw-bold mb-1 text-dark">Qualification</div>
                    <div className="text-secondary">{p.qualification}</div>
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="small fw-bold mb-1 text-dark">Experience</div>
                    <div className="text-secondary">{p.experience}</div>
                  </div>
                </div>
              </div>

              <div className="mb-0">
                <h5 className="fw-bold text-dark mb-2">Short Biography</h5>
                <p className="text-muted leading-relaxed mb-0">{p.bio}</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
