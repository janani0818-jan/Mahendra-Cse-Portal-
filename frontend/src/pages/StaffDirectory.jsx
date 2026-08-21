import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// All 27 Official CSE Faculty Members (Assistant Professors & Lecturers)
const staffMembers = [
  { 
    id: 2, 
    name: 'Mr. R. Durairam', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Specializing in Compiler Design, Automata Theory, Lexical Syntax Analysis, and Computation Engineering.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Compiler Design & Theory of Computation',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 3, 
    name: 'Mr. K. Meiyalagan', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Handling Data Structures & Algorithms Laboratory and Problem Solving in C++.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '7+ Years experience', 
    spec: 'Data Structures & Algorithms',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 4, 
    name: 'Mrs. P. Jayasutha', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Expert in Software Engineering, Object-Oriented System Design, and Enterprise Software Architecture.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '10+ Years experience', 
    spec: 'Software Engineering & System Design',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 5, 
    name: 'Ms. G. Divyabharathi', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 3rd Year Sec C. Conducting labs and theory on Machine Learning Techniques and Deep Learning.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'Machine Learning & Data Science',
    image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 6, 
    name: 'Mrs. M. Parvathi', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Leading research in Software Testing & Automation, Automated Quality Assurance, and Machine Learning Labs.',
    qualification: 'M.E., Ph.D. in Computer Science', 
    experience: '12+ Years experience', 
    spec: 'Software Testing & Automation',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 7, 
    name: 'Mrs. R. Sowmiya', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Specialist in Database Systems, Cloud Architecture, and Distributed Enterprise Systems.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'Database Systems & Cloud Architecture',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 8, 
    name: 'Mr. C. Krishnan', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 3rd Year Sec B. Senior researcher in Machine Learning Techniques and Predictive AI Systems.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '11+ Years experience', 
    spec: 'Machine Learning Techniques & AI',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 9, 
    name: 'Mrs. M. Brindha', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Teaching Web Technologies, Full-Stack Frameworks, and User Interface Engineering.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Web Technologies & UI Engineering',
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 10, 
    name: 'Mrs. C.B. Mayuri', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 3rd Year Sec A. Expert in Computer Networks, Network Security, and Laboratory Infrastructure.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '10+ Years experience', 
    spec: 'Computer Networks & Security',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 11, 
    name: 'Mrs. E. Poongodi', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 2nd Year Sec C. Handling Object Oriented Programming with C++ and C++ Laboratory.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'OOPS with C++ & DSA Laboratory',
    image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 12, 
    name: 'Mrs. M.A. Yaazhini', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 2nd Year Sec A. Expert in Object Oriented Programming with C++ and OOPS Laboratory.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Object Oriented Programming with C++',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 13, 
    name: 'Mr. R. Ashok Kumar', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Expert in Software Testing & Automation, Computer Networks Laboratory, and Infrastructure Maintenance.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Software Testing & Computer Networks',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 14, 
    name: 'Mrs. A. Aruna', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Specialist in Artificial Intelligence, Neural Networks, and Natural Language Processing.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'Artificial Intelligence & Neural Networks',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 15, 
    name: 'Mrs. I. Jenifer', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 2nd Year Sec D. Specializing in Database Management Systems and DBMS Laboratory.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'DBMS & Data Management',
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 16, 
    name: 'Mrs. B. Mythily', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 2nd Year Sec B. Specializing in Database Management Systems and SQL Relational Architecture.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '10+ Years experience', 
    spec: 'Database Management Systems & SQL',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 17, 
    name: 'Mr. N. Sankar', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Handling Operating Systems, Linux Kernel Architecture, and Embedded Systems.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Operating Systems & Embedded Systems',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 18, 
    name: 'Ms. R. Jeevadharshini', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'In charge of DBMS Laboratory and Relational Database Schema Systems.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '6+ Years experience', 
    spec: 'Database Systems & SQL Lab',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 19, 
    name: 'Mr. M. Vignesh', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Specialist in Cyber Security, Cryptography, and Computer Networks.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '7+ Years experience', 
    spec: 'Cyber Security & Network Defense',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 20, 
    name: 'Mr. A. Mohanasundaram', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Handling Advanced Java Programming, Enterprise Web Services, and Object Oriented Systems.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'Advanced Java & Enterprise Architecture',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 21, 
    name: 'Mrs. P. Banupriya', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Specializing in Advanced Java Programming, Principles of Compiler Design, and Machine Learning Laboratories.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '10+ Years experience', 
    spec: 'Advanced Java Programming & Machine Learning',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 22, 
    name: 'Mrs. G. Deepa', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Class Advisor for 3rd Year Sec D. Specialist in Computer Networks, Network Laboratories, and Systems Admin.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '9+ Years experience', 
    spec: 'Computer Networks & Network Lab',
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 23, 
    name: 'Mr. Tamizharasan', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Expert in Distributed Systems, Cloud Optimization, and Microservices Architecture.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '8+ Years experience', 
    spec: 'Distributed Systems & Cloud Computing',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 24, 
    name: 'Mrs. P. Thangam', 
    designation: 'Lecturer', 
    dept: 'Computer Science & Engineering',
    bio: 'Teaching Advanced Java Programming, Object Oriented Programming, and Java & Soft Skills Laboratories.',
    qualification: 'M.E. in Computer Science', 
    experience: '6+ Years experience', 
    spec: 'Advanced Java & Software Labs',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 25, 
    name: 'Mrs. M. Gokila', 
    designation: 'Assistant Professor', 
    dept: 'Computer Science & Engineering',
    bio: 'Handling DSA Laboratory and Computer Programming fundamentals.',
    qualification: 'M.E. in Computer Science & Engineering', 
    experience: '6+ Years experience', 
    spec: 'DSA Laboratory & Programming',
    image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 26, 
    name: 'Ms. P. Ramya', 
    designation: 'Lecturer', 
    dept: 'Computer Science & Engineering',
    bio: 'Specialist in Database Management Systems, Advanced Java Programming, and DBMS Laboratories.',
    qualification: 'M.E. in Computer Science', 
    experience: '5+ Years experience', 
    spec: 'DBMS & Advanced Java',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 27, 
    name: 'Ms. V. Anitha', 
    designation: 'Lecturer', 
    dept: 'Computer Science & Engineering',
    bio: 'Teaching Data Structures and Algorithms & DSA Laboratory for 2nd Year students.',
    qualification: 'M.E. in Computer Science', 
    experience: '5+ Years experience', 
    spec: 'Data Structures & Algorithms',
    image: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80'
  },
  { 
    id: 28, 
    name: 'Ms. M. Sivadharshini', 
    designation: 'Lecturer', 
    dept: 'Computer Science & Engineering',
    bio: 'Specialist in Data Structures and Algorithms & DSA Laboratory.',
    qualification: 'M.E. in Computer Science', 
    experience: '5+ Years experience', 
    spec: 'Data Structures & Problem Solving',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  }
];

export const StaffDirectory = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStaff = staffMembers.filter(member => {
    return member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           member.spec.toLowerCase().includes(searchQuery.toLowerCase()) ||
           member.designation.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="py-5 bg-light min-vh-100">
      {/* Custom Hover Animation Styles */}
      <style>{`
        .staff-card-wrapper {
          transition: transform 0.35s cubic-bezier(0.165, 0.84, 0.44, 1), box-shadow 0.35s ease;
        }
        .staff-card-wrapper:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12) !important;
        }
        .staff-img-wrapper {
          overflow: hidden;
          position: relative;
          border-radius: 1rem;
        }
        .staff-img-hover {
          transition: transform 0.45s cubic-bezier(0.165, 0.84, 0.44, 1), filter 0.45s ease;
        }
        .staff-card-wrapper:hover .staff-img-hover {
          transform: scale(1.08);
          filter: brightness(1.04);
        }
      `}</style>

      <div className="container">
        
        {/* Header Section */}
        <div className="text-center mb-4">
          <h2 className="display-6 fw-bold text-dark mb-2">Faculty Directory</h2>
          <p className="text-muted col-lg-8 mx-auto lead fs-6 mb-0">
            Official faculty directory of Computer Science & Engineering ({staffMembers.length} Staff Members).
          </p>
        </div>

        {/* Centered Search Bar */}
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6">
              <div className="input-group shadow-sm rounded-pill overflow-hidden border">
                <span className="input-group-text bg-white border-0 ps-3.5 text-muted">
                  <i className="fa-solid fa-magnifying-glass"></i>
                </span>
                <input 
                  type="text" 
                  className="form-control bg-white border-0 ps-1 text-dark py-2"
                  placeholder="Search Faculty By Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    className="btn bg-white border-0 text-muted pe-3"
                    onClick={() => setSearchQuery('')}
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Staff Grid Cards with Smooth Image Hover Effect */}
        <div className="row g-4 mb-5">
          {filteredStaff.map((staff) => (
            <div key={staff.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
              <div className="card h-100 border-0 shadow-sm rounded-4 bg-white staff-card-wrapper text-center p-3" style={{ cursor: 'pointer' }}>
                
                {/* Staff Photo with Smooth Zoom Hover */}
                <div className="staff-img-wrapper mb-3 mx-auto w-100" style={{ height: '210px' }}>
                  <img 
                    src={staff.image} 
                    alt={staff.name} 
                    className="w-100 h-100 object-fit-cover staff-img-hover" 
                  />
                  <span 
                    className="position-absolute top-0 end-0 m-2 badge bg-dark bg-opacity-75 text-white rounded-pill shadow-sm fw-bold px-2.5 py-1.5" 
                    style={{ fontSize: '0.62rem', zIndex: 2 }}
                  >
                  </span>
                </div>
                
                {/* Staff Name & Designation */}
                <h6 className="fw-bold text-dark mb-1 fs-6 text-truncate" title={staff.name}>{staff.name}</h6>
                <p className="text-primary fw-semibold small mb-3 text-truncate" title={staff.designation} style={{ fontSize: '0.82rem' }}>
                  {staff.designation}
                </p>

                {/* View Profile Button */}
                <Link 
                  to={`/staff-profile/${staff.id}`} 
                  className="btn btn-outline-primary btn-sm w-100 rounded-pill fw-bold mt-auto py-2 shadow-sm"
                >
                  View Profile <i className="fa-solid fa-arrow-right ms-1"></i>
                </Link>

              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
