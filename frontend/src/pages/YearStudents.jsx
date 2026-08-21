import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

// Subject Topic Real Image Mapping
const getSubjectImage = (code, subjectName) => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (subjectName || '').toUpperCase();

  if (codeUpper.includes('CN') || nameUpper.includes('NETWORK')) {
    return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('MLT') || nameUpper.includes('MACHINE LEARNING')) {
    return 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('DBMS') || nameUpper.includes('DATABASE')) {
    return 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('DSA') || nameUpper.includes('DATA STRUCTURE')) {
    return 'https://images.unsplash.com/photo-1516116211223-48a122638e59?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('OOPS') || nameUpper.includes('OBJECT')) {
    return 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('AJP') || nameUpper.includes('JAVA')) {
    return 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('PCD') || nameUpper.includes('COMPILER')) {
    return 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('STA') || nameUpper.includes('TESTING')) {
    return 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('DM') || nameUpper.includes('DISCRETE')) {
    return 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('APTITUDE') || nameUpper.includes('CRITICAL')) {
    return 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=200';
  }
  if (codeUpper.includes('COI') || nameUpper.includes('CONSTITUTION')) {
    return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=200';
  }
  return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=200';
};

// Default Weekly Timetable Schedules for 3rd Year
const defaultSchedules3rdYear = {
  'A': {
    'Monday': ['AJP', 'AJP', 'APTITUDE', 'APTITUDE', 'MLT', 'COI', 'C/L/S'],
    'Tuesday': ['PCD', 'PCD', 'AJP', 'AJP', 'STA', 'CN', 'CN'],
    'Wednesday': ['STA', 'PCD', 'APTITUDE', 'APTITUDE', 'MLT', 'JS & SS LAB', 'STA'],
    'Thursday': ['STA', 'PCD', 'AJP', 'AJP', 'CN', 'CN LAB', 'CN LAB'],
    'Friday': ['MLT', 'MLT', 'CN', 'STA', 'PCD', 'MLT LAB', 'MLT LAB']
  },
  'B': {
    'Monday': ['MLT LAB', 'MLT LAB', 'AJP', 'AJP', 'STA', 'STA', 'CN'],
    'Tuesday': ['AJP', 'AJP', 'MLT', 'STA', 'PCD', 'PCD', 'CN LAB'],
    'Wednesday': ['MLT', 'MLT', 'CN', 'PCD', 'APTITUDE', 'APTITUDE', 'JS & SS LAB'],
    'Thursday': ['AJP', 'AJP', 'C/L/S', 'CN', 'APTITUDE', 'APTITUDE', 'STA'],
    'Friday': ['CN LAB', 'CN LAB', 'PCD', 'MLT', 'STA', 'PCD', 'COI']
  },
  'C': {
    'Monday': ['CN LAB', 'CN LAB', 'CN', 'STA', 'PCD', 'PCD', 'CN'],
    'Tuesday': ['MLT', 'STA', 'APTITUDE', 'APTITUDE', 'AJP', 'PCD', 'PCD'],
    'Wednesday': ['JS & SS LAB', 'JS & SS LAB', 'AJP', 'AJP', 'CN', 'MLT', 'MLT'],
    'Thursday': ['STA', 'CN', 'APTITUDE', 'APTITUDE', 'PCD', 'MLT LAB', 'MLT LAB'],
    'Friday': ['AJP', 'AJP', 'COI', 'PCD', 'MLT', 'STA', 'C/L/S']
  },
  'D': {
    'Monday': ['STA', 'MLT', 'PCD', 'PCD', 'AJP', 'AJP', 'STA'],
    'Tuesday': ['MLT LAB', 'MLT LAB', 'CN', 'PCD', 'APTITUDE', 'APTITUDE', 'STA'],
    'Wednesday': ['AJP', 'AJP', 'CN', 'CN', 'PCD', 'COI', 'C/L/S'],
    'Thursday': ['JS & SS LAB', 'JS & SS LAB', 'STA', 'PCD', 'APTITUDE', 'APTITUDE', 'MLT'],
    'Friday': ['MLT', 'MLT', 'CN LAB', 'CN LAB', 'AJP', 'AJP', 'CN']
  }
};

// Default Weekly Timetable Schedules for 2nd Year
const defaultSchedules2ndYear = {
  'A': {
    'Monday': ['DM', 'DM', 'DSA', 'DSA', 'DBMS', 'UHV', 'COI'],
    'Tuesday': ['DBMS', 'DBMS', 'OOPS', 'OOPS', 'DM', 'DSA LAB', 'DSA LAB'],
    'Wednesday': ['OOPS', 'OOPS', 'DM', 'DM', 'DSA', 'DBMS LAB', 'DBMS LAB'],
    'Thursday': ['DSA', 'DSA', 'UHV', 'DBMS', 'OOPS LAB', 'OOPS LAB', 'OOPS LAB'],
    'Friday': ['DBMS', 'DBMS', 'DSA', 'OOPS', 'DM', 'COI', 'COI']
  },
  'B': {
    'Monday': ['DSA LAB', 'DSA LAB', 'DM', 'DM', 'DBMS', 'DBMS', 'UHV'],
    'Tuesday': ['OOPS', 'OOPS', 'DSA', 'DSA', 'DBMS LAB', 'DBMS LAB', 'DM'],
    'Wednesday': ['DM', 'DM', 'DBMS', 'DBMS', 'OOPS', 'OOPS LAB', 'OOPS LAB'],
    'Thursday': ['DBMS', 'DBMS', 'OOPS', 'OOPS', 'DSA', 'DSA', 'COI'],
    'Friday': ['DSA', 'DSA', 'UHV', 'DM', 'OOPS', 'COI', 'COI']
  },
  'C': {
    'Monday': ['DBMS LAB', 'DBMS LAB', 'OOPS', 'OOPS', 'DM', 'DM', 'DSA'],
    'Tuesday': ['DSA', 'DSA', 'DBMS', 'DBMS', 'OOPS LAB', 'OOPS LAB', 'UHV'],
    'Wednesday': ['OOPS', 'OOPS', 'DSA LAB', 'DSA LAB', 'DBMS', 'DBMS', 'COI'],
    'Thursday': ['DM', 'DM', 'OOPS', 'OOPS', 'DSA', 'DSA', 'COI'],
    'Friday': ['DBMS', 'DBMS', 'UHV', 'DM', 'DSA', 'COI', 'COI']
  },
  'D': {
    'Monday': ['OOPS LAB', 'OOPS LAB', 'DBMS', 'DBMS', 'DM', 'DM', 'DSA'],
    'Tuesday': ['DM', 'DM', 'DSA LAB', 'DSA LAB', 'OOPS', 'OOPS', 'COI'],
    'Wednesday': ['DSA', 'DSA', 'DBMS LAB', 'DBMS LAB', 'OOPS', 'OOPS', 'UHV'],
    'Thursday': ['DBMS', 'DBMS', 'DSA', 'DSA', 'DM', 'DM', 'COI'],
    'Friday': ['OOPS', 'OOPS', 'UHV', 'DBMS', 'DSA', 'COI', 'COI']
  }
};

// Staff & Subjects Mapping for 2nd Year
const sectionStaffMap2ndYear = {
  'A': [
    { name: "Dr. P. Shanthidevi, Hod/Maths", subject: "Discrete Mathematics (MA24132)", code: "DM" },
    { name: "Trainer - 1 (Ms. V. Anitha, Lect/CSE)", subject: "Data Structures and Algorithms (CS24131)", code: "DSA" },
    { name: "Mrs. B. Mythily, AP/CSE", subject: "Database Management Systems (CS24132)", code: "DBMS" },
    { name: "Mrs. M.A. Yaazhini, AP/CSE", subject: "Object Oriented Programming with C++ (CS24133)", code: "OOPS" },
    { name: "Mr. P. Murugesan, AP/Che", subject: "Universal Human Values (MC24003)", code: "UHV" },
    { name: "Dr. P. Jamunarani, Hod/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Mr. K. Meiyalagan, AP/CSE", subject: "DSA Laboratory (CS24231)", code: "DSA LAB" },
    { name: "Ms. R. Jeevadharshini, AP/CSE", subject: "DBMS Laboratory (CS24232)", code: "DBMS LAB" },
    { name: "Mrs. M.A. Yaazhini, AP/CSE", subject: "OOPS with C++ Laboratory (CS24233)", code: "OOPS LAB" }
  ],
  'B': [
    { name: "Dr. P. Shanthidevi, Hod/Maths", subject: "Discrete Mathematics (MA24132)", code: "DM" },
    { name: "Trainer - 1 (Ms. V. Anitha, Lect/CSE)", subject: "Data Structures and Algorithms (CS24131)", code: "DSA" },
    { name: "Mrs. B. Mythily, AP/CSE", subject: "Database Management Systems (CS24132)", code: "DBMS" },
    { name: "Mrs. M.A. Yaazhini, AP/CSE", subject: "Object Oriented Programming with C++ (CS24133)", code: "OOPS" },
    { name: "Mr. P. Kathirvel, AP/Civil", subject: "Universal Human Values (MC24003)", code: "UHV" },
    { name: "Dr. P. Jamunarani, Hod/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Ms. V. Anitha, Lect/CSE", subject: "DSA Laboratory (CS24231)", code: "DSA LAB" },
    { name: "Mrs. B. Mythily, AP/CSE", subject: "DBMS Laboratory (CS24232)", code: "DBMS LAB" },
    { name: "Ms. P. Ramya, Lect/CSE", subject: "OOPS with C++ Laboratory (CS24233)", code: "OOPS LAB" }
  ],
  'C': [
    { name: "Mrs. R. Divya, AP/Maths", subject: "Discrete Mathematics (MA24132)", code: "DM" },
    { name: "Trainer - 1 (Mrs. M. Sivadharshini, Lect/CSE)", subject: "Data Structures and Algorithms (CS24131)", code: "DSA" },
    { name: "Mrs. I. Jenifer, AP/CSE", subject: "Database Management Systems (CS24132)", code: "DBMS" },
    { name: "Mrs. E. Poongodi, AP/CSE", subject: "Object Oriented Programming with C++ (CS24133)", code: "OOPS" },
    { name: "Mr. P. Kathirvel, AP/Civil", subject: "Universal Human Values (MC24003)", code: "UHV" },
    { name: "Dr. P. Jamunarani, Hod/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Mrs. M. Sivadharshini, Lect/CSE", subject: "DSA Laboratory (CS24231)", code: "DSA LAB" },
    { name: "Ms. P. Ramya, Lect/CSE", subject: "DBMS Laboratory (CS24232)", code: "DBMS LAB" },
    { name: "Mrs. E. Poongodi, AP/CSE", subject: "OOPS with C++ Laboratory (CS24233)", code: "OOPS LAB" }
  ],
  'D': [
    { name: "Mrs. G. Divya, AP/Maths", subject: "Discrete Mathematics (MA24132)", code: "DM" },
    { name: "Trainer - 1 (Mrs. M. Sivadharshini, Lect/CSE)", subject: "Data Structures and Algorithms (CS24131)", code: "DSA" },
    { name: "Mrs. I. Jenifer, AP/CSE", subject: "Database Management Systems (CS24132)", code: "DBMS" },
    { name: "Mrs. E. Poongodi, AP/CSE", subject: "Object Oriented Programming with C++ (CS24133)", code: "OOPS" },
    { name: "Mrs. P. Meera, AP/Civil", subject: "Universal Human Values (MC24003)", code: "UHV" },
    { name: "Dr. P. Jamunarani, Hod/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Mrs. M. Gokila, AP/CSE", subject: "DSA Laboratory (CS24231)", code: "DSA LAB" },
    { name: "Mrs. I. Jenifer, AP/CSE", subject: "DBMS Laboratory (CS24232)", code: "DBMS LAB" },
    { name: "Mrs. P. Thangam, Lect/CSE", subject: "OOPS with C++ Laboratory (CS24233)", code: "OOPS LAB" }
  ]
};

// Staff & Subjects Mapping for 3rd Year
const sectionStaffMap3rdYear = {
  'A': [
    { name: "Mrs. C.B. Mayuri, AP/CSE", subject: "Computer Networks (CS24151)", code: "CN" },
    { name: "Mr. R. Durairam, AP/CSE", subject: "Principles of Compiler Design (CS24152)", code: "PCD" },
    { name: "Mr. C. Krishnan, AP/CSE", subject: "Machine Learning Techniques (CS24153)", code: "MLT" },
    { name: "Mrs. M. Parvathi, AP/CSE", subject: "Software Testing & Automation (CS24525)", code: "STA" },
    { name: "Mrs. P. Ramya, Lect/CSE", subject: "Advanced Java Programming (CS24355)", code: "AJP" },
    { name: "Dr. P. Jamunarani, Hod/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Trainer - 1", subject: "Interpretation & Critical Thinking (MA24651)", code: "APTITUDE" },
    { name: "Mrs. C.B. Mayuri, AP/CSE", subject: "Computer Networks Laboratory (CS24361)", code: "CN LAB" },
    { name: "Mrs. M. Parvathi, AP/CSE", subject: "Machine Learning Techniques Laboratory (CS24362)", code: "MLT LAB" },
    { name: "Mr. B. Vijayan, AP/English", subject: "Interview Skills & Soft Skills Laboratory (CS24363)", code: "JS & SS LAB" }
  ],
  'B': [
    { name: "Mrs. G. Deepa, AP/CSE", subject: "Computer Networks (CS24351)", code: "CN" },
    { name: "Mrs. P. Banupriya, AP/CSE", subject: "Principles of Compiler Design (CS24352)", code: "PCD" },
    { name: "Mr. C. Krishnan, AP/CSE", subject: "Machine Learning Techniques (CS24353)", code: "MLT" },
    { name: "Mrs. M. Parvathi, AP/CSE", subject: "Software Testing & Automation (CS24354)", code: "STA" },
    { name: "Mr. A. Mohanasundaram, AP/CSE", subject: "Advanced Java Programming (CS24355)", code: "AJP" },
    { name: "Mr. K. Mahesh, AP/Civ", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Trainer - 1", subject: "Interpretation & Critical Thinking (MA24351)", code: "APTITUDE" },
    { name: "Mrs. G. Deepa, AP/CSE", subject: "Computer Networks Laboratory (CS24361)", code: "CN LAB" },
    { name: "Mr. C. Krishnan, AP/CSE", subject: "Machine Learning Techniques Laboratory (CS24362)", code: "MLT LAB" },
    { name: "Mrs. R. Gowri, AP/English", subject: "Interview Skills & Soft Skills Laboratory (CS24363)", code: "JS & SS LAB" }
  ],
  'C': [
    { name: "Mrs. C.B. Mayuri, AP/CSE", subject: "Computer Networks (CS24351)", code: "CN" },
    { name: "Mr. R. Durairam, AP/CSE", subject: "Principles of Compiler Design (CS24352)", code: "PCD" },
    { name: "Mrs. G. Divyabharathi, AP/CSE", subject: "Machine Learning Techniques (CS24353)", code: "MLT" },
    { name: "Mr. R. Ashok Kumar, AP/CSE", subject: "Software Testing & Automation (CS24354)", code: "STA" },
    { name: "Mrs. P. Thangam, Lect/CSE", subject: "Advanced Java Programming (CS24355)", code: "AJP" },
    { name: "Mr. T. Periyasamy, AP/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Trainer - 1", subject: "Interpretation & Critical Thinking (MA24351)", code: "APTITUDE" },
    { name: "Mr. R. Durairam, AP/CSE", subject: "Computer Networks Laboratory (CS24361)", code: "CN LAB" },
    { name: "Mrs. G. Divyabharathi, AP/CSE", subject: "Machine Learning Techniques Laboratory (CS24362)", code: "MLT LAB" },
    { name: "Mrs. P. Thangam, Lect/CSE", subject: "Interview Skills & Soft Skills Laboratory (CS24363)", code: "JS & SS LAB" }
  ],
  'D': [
    { name: "Mrs. C.B. Mayuri, AP/CSE", subject: "Computer Networks (CS24151)", code: "CN" },
    { name: "Mrs. P. Banupriya, AP/CSE", subject: "Principles of Compiler Design (CS24152)", code: "PCD" },
    { name: "Mrs. G. Divyabharathi, AP/CSE", subject: "Machine Learning Techniques (CS24153)", code: "MLT" },
    { name: "Mr. R. Ashok Kumar, AP/CSE", subject: "Software Testing & Automation (CS24525)", code: "STA" },
    { name: "Mrs. P. Thangam, Lect/CSE", subject: "Advanced Java Programming (CS24355)", code: "AJP" },
    { name: "Mrs. S. Shabeetha, AP/Che", subject: "Constitution Of India (MC24005)", code: "COI" },
    { name: "Trainer - 1", subject: "Interpretation & Critical Thinking (MA24651)", code: "APTITUDE" },
    { name: "Mr. R. Ashok Kumar, AP/CSE", subject: "Computer Networks Laboratory (CS24361)", code: "CN LAB" },
    { name: "Mrs. P. Banupriya, AP/CSE", subject: "Machine Learning Techniques Laboratory (CS24362)", code: "MLT LAB" },
    { name: "Mr. B. Pannerselvam, AP/English", subject: "Interview Skills & Soft Skills Laboratory (CS24363)", code: "JS & SS LAB" }
  ]
};

const classAdvisors2ndYear = {
  'A': 'Mrs. M.A. YAAZHINI',
  'B': 'Mrs. B. MYTHILY',
  'C': 'Mrs. E. POONGODI',
  'D': 'Mrs. I. JENIFER'
};

const classAdvisors3rdYear = {
  'A': 'Mrs. M.parvathi',
  'B': 'Mr. C. KRISHNAN',
  'C': 'Mrs. G. DIVYABHARATHI',
  'D': 'Mrs. R.Ashok kumar'
};

const classAdvisors4thYear = {
  'A': 'Dr. P. SENIL',
  'B': 'Mrs. S. TAMILSELVI',
  'C': 'Mr. S. SENTHILKUMAR',
  'D': 'Mrs. R. SANTHIYA'
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const YearStudents = () => {
  const { yearNum } = useParams();
  const { user } = useAuth();

  const [activeSection, setActiveSection] = useState('A');
  const [selectedStaffCode, setSelectedStaffCode] = useState(null);
  const [students, setStudents] = useState([]);
  const [dbTimetable, setDbTimetable] = useState([]);

  // Clickable timetable -> Class Details -> Assessment Marks
  const [selectedClass, setSelectedClass] = useState(null);
  const [assessmentType, setAssessmentType] = useState('CAT 1');
  const [maxMarks, setMaxMarks] = useState(50);
  const [classRoster, setClassRoster] = useState([]);
  const [classMarks, setClassMarks] = useState({});
  const [classRemarks, setClassRemarks] = useState({});
  const [marksLoading, setMarksLoading] = useState(false);
  const [marksSaving, setMarksSaving] = useState(false);
  const [marksMessage, setMarksMessage] = useState(null);

  // Edit Mode & Slot State
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSlot, setEditSlot] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const yearOrdinal = yearNum === '2' ? 'Second' : yearNum === '4' ? 'Fourth' : 'Third';
  const numericYear = parseInt(yearNum || '2', 10);

  const fetchTimetable = () => {
    api.get(`/academic/timetable/${numericYear}/${activeSection}`)
      .then(res => {
        if (res.data && res.data.length > 0) {
          setDbTimetable(res.data);
        } else {
          setDbTimetable([]);
        }
      })
      .catch(() => {
        setDbTimetable([]);
      });
  };

  useEffect(() => {
    setSelectedStaffCode(null);
    fetchTimetable();

    api.get(`/students/?year=${numericYear}`).then(res => {
      setStudents(res.data || []);
    }).catch(() => {
      setStudents([]);
    });
  }, [yearNum, activeSection]);

  const staffListMap = numericYear === 3 ? sectionStaffMap3rdYear : sectionStaffMap2ndYear;
  const advisorMap = numericYear === 3 ? classAdvisors3rdYear : numericYear === 4 ? classAdvisors4thYear : classAdvisors2ndYear;

  const fallbackStaffList = staffListMap[activeSection] || staffListMap['A'];
  const currentAdvisor = advisorMap[activeSection] || 'Class Advisor';

  const staffList = useMemo(() => {
    if (dbTimetable && dbTimetable.length > 0) {
      const dbMap = new Map();
      dbTimetable.forEach((entry) => {
        const code = entry.subject_code || entry.subject_name;
        if (code && !dbMap.has(code) && code !== 'TEA' && code !== 'LUNCH' && code !== 'FREE') {
          dbMap.set(code, {
            code: code,
            name: entry.faculty_name || 'Staff Member',
            subject: entry.subject_name || code
          });
        }
      });

      const predefinedOrder = ["CN", "PCD", "MLT", "STA", "AJP", "COI", "APTITUDE", "CN LAB", "MLT LAB", "JS & SS LAB"];
      const ordered = [];

      predefinedOrder.forEach(code => {
        if (dbMap.has(code)) {
          ordered.push(dbMap.get(code));
          dbMap.delete(code);
        }
      });

      dbMap.forEach(val => ordered.push(val));
      if (ordered.length > 0) {
        return ordered;
      }
    }
    return fallbackStaffList;
  }, [dbTimetable, fallbackStaffList]);

  // Helper to match subject code from database or default weekly schedules
  const getPeriodSubjectCode = (day, periodIdx) => {
    // 1. Try DB Timetable first
    if (dbTimetable && dbTimetable.length > 0) {
      const entry = dbTimetable.find(
        (t) => t.day_of_week.toLowerCase() === day.toLowerCase() && t.period_number === (periodIdx + 1)
      );
      if (entry && (entry.subject_code || entry.subject_name)) {
        return entry.subject_code || entry.subject_name;
      }
    }

    // 2. Fallback to default weekly schedule for this Year & Section
    const defaultDict = numericYear === 3 ? defaultSchedules3rdYear : defaultSchedules2ndYear;
    const secDict = defaultDict[activeSection] || defaultDict['A'];
    const dayArr = secDict[day];
    if (dayArr && dayArr[periodIdx]) {
      return dayArr[periodIdx];
    }

    return 'FREE';
  };

  const openClassDetails = (day, periodNum) => {
    const existing = dbTimetable.find(
      t => t.day_of_week?.toLowerCase() === day.toLowerCase() &&
        Number(t.period_number) === periodNum
    );
    const code = existing?.subject_code || getPeriodSubjectCode(day, periodNum - 1);
    const matchedStaff = staffList.find(item => item.code === code);
    if (!code || code === 'FREE') return;

    setSelectedClass({
      year_num: numericYear,
      section_code: activeSection,
      subject_code: existing?.subject_code || code,
      subject_name: existing?.subject_name || matchedStaff?.subject || code,
      faculty_name: existing?.faculty_name || matchedStaff?.name || 'Faculty Staff',
      period_number: periodNum,
      period_time: existing?.period_time || '',
      room_number: existing?.room_number || `CSE Block ${yearOrdinal} Year, Room 30${numericYear}`
    });
    setClassRoster([]);
    setClassMarks({});
    setClassRemarks({});
    setAssessmentType('CAT 1');
    setMarksMessage(null);
  };

  const loadClassMarks = async (type = assessmentType) => {
    if (!selectedClass) return;
    setMarksLoading(true);
    setMarksMessage(null);
    try {
      const rosterRes = await api.get(
        `/students/class-roster?year=${selectedClass.year_num}&section=${encodeURIComponent(selectedClass.section_code)}`
      );
      setClassRoster(rosterRes.data || []);

      const marksRes = await api.get('/assessments/class-marks', {
        params: {
          year_num: selectedClass.year_num,
          section_code: selectedClass.section_code,
          subject_code: selectedClass.subject_code,
          subject_name: selectedClass.subject_name,
          assessment_type: type
        }
      });

      const nextMarks = {};
      const nextRemarks = {};
      (marksRes.data || []).forEach(item => {
        nextMarks[item.student_roll_number] = item.marks_obtained ?? '';
        nextRemarks[item.student_roll_number] = item.remarks || '';
      });
      setClassMarks(nextMarks);
      setClassRemarks(nextRemarks);
      if (marksRes.data?.length) setMaxMarks(marksRes.data[0].max_marks || 50);
    } catch (err) {
      setMarksMessage({
        type: 'danger',
        text: 'Unable to load class roster or saved marks. Make sure you are logged in as Faculty, HOD or Admin.'
      });
    } finally {
      setMarksLoading(false);
    }
  };

  const saveClassMarks = async () => {
    if (!selectedClass) return;
    const limit = Number(maxMarks);

    if (!Number.isFinite(limit) || limit <= 0) {
      setMarksMessage({ type: 'danger', text: 'Maximum marks must be greater than 0.' });
      return;
    }

    const invalid = classRoster.some(student => {
      const value = classMarks[student.roll_number];
      return value !== '' && value != null &&
        (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > limit);
    });

    if (invalid) {
      setMarksMessage({ type: 'danger', text: `Marks must be between 0 and ${limit}.` });
      return;
    }

    setMarksSaving(true);
    try {
      await api.post('/assessments/class-marks', {
        year_num: selectedClass.year_num,
        section_code: selectedClass.section_code,
        subject_code: selectedClass.subject_code,
        subject_name: selectedClass.subject_name,
        assessment_type: assessmentType,
        max_marks: limit,
        assessment_date: new Date().toISOString().slice(0, 10),
        marks: classRoster.map(student => ({
          student_roll_number: student.roll_number,
          student_name: student.student_name,
          marks_obtained:
            classMarks[student.roll_number] === '' || classMarks[student.roll_number] == null
              ? null
              : Number(classMarks[student.roll_number]),
          remarks: classRemarks[student.roll_number] || null
        }))
      });
      setMarksMessage({ type: 'success', text: `${assessmentType} marks saved successfully.` });
    } catch (err) {
      setMarksMessage({
        type: 'danger',
        text: err.response?.data?.detail || 'Could not save marks.'
      });
    } finally {
      setMarksSaving(false);
    }
  };

  // Open Edit Modal for a specific slot
  const openEditModal = (day, periodNum) => {
    const periodTimeMap = {
      1: "09:20 AM - 10:15 AM",
      2: "10:15 AM - 11:10 AM",
      3: "11:20 AM - 12:15 PM",
      4: "12:15 PM - 01:10 PM",
      5: "02:00 PM - 02:50 PM",
      6: "02:50 PM - 03:40 PM",
      7: "03:40 PM - 04:30 PM"
    };

    const currentCode = getPeriodSubjectCode(day, periodNum - 1);
    const existing = dbTimetable.find(
      (t) => t.day_of_week.toLowerCase() === day.toLowerCase() && t.period_number === periodNum
    );

    const subCode = existing?.subject_code || currentCode || 'CN';
    const matchedStaff = staffList.find(s => s.code === subCode);

    setEditSlot({
      day,
      periodNum,
      periodTime: existing?.period_time || periodTimeMap[periodNum] || '',
      subjectCode: subCode,
      subjectName: existing?.subject_name || matchedStaff?.subject || subCode,
      facultyName: existing?.faculty_name || matchedStaff?.name || 'Faculty Staff'
    });
  };

  // Save Slot Edit to Backend API & Database
  const handleSaveSlot = async () => {
    if (!editSlot) return;
    setIsSaving(true);
    try {
      await api.post('/academic/timetable/update-slot', {
        year_num: numericYear,
        section_code: activeSection,
        day_of_week: editSlot.day,
        period_number: editSlot.periodNum,
        period_time: editSlot.periodTime,
        subject_code: editSlot.subjectCode,
        subject_name: editSlot.subjectName,
        faculty_name: editSlot.facultyName,
        room_number: `CSE Block ${yearOrdinal} Year, Room 30${numericYear}`
      });

      // Instantly refresh live timetable from Database
      fetchTimetable();

      setEditSlot(null);
      setIsEditMode(false);
    } catch (err) {
      alert("Failed to update timetable slot. Please check backend connection.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="py-5 bg-light min-vh-100">
      <div className="container">
        
        {/* Header & Section Switcher Bar */}
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
          <div className="row align-items-center g-3">
            <div className="col-12 col-xl-7">
              <h3 className="fw-bold text-primary mb-1 text-truncate">
                {yearOrdinal} Year — Section {activeSection} Timetable & Dashboard
              </h3>
              <p className="text-muted small mb-0">
                Academic Year 2024-2028 • <strong>Class Advisor:</strong> <span className="text-dark fw-bold">{currentAdvisor}</span>
              </p>
            </div>

            <div className="col-12 col-xl-5 text-xl-end">
              <div className="d-flex flex-column align-items-xl-end align-items-start gap-2">
                {/* Section Buttons Row & Edit Timetable Button */}
                <div className="d-inline-flex align-items-center gap-2 flex-wrap">
                  <span className="small text-muted fw-bold me-1">Section:</span>
                  {['A', 'B', 'C', 'D'].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 fw-bold ${activeSection === sec ? 'btn-primary shadow-sm' : 'btn-outline-secondary'}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveSection(sec);
                        setSelectedStaffCode(null);
                      }}
                    >
                      Section {sec}
                    </button>
                  ))}

                  {/* Edit Timetable Toggle Button (Disabled for signed-up Google users & students) */}
                  {user?.role !== 'Student' && user?.canEditTimetable !== false && (
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill px-3.5 py-1.5 fw-bold ms-2 ${isEditMode ? 'btn-danger shadow-sm' : 'btn-outline-primary'}`}
                      onClick={() => setIsEditMode(!isEditMode)}
                    >
                      <i className={`fa-solid ${isEditMode ? 'fa-xmark' : 'fa-pen-to-square'} me-1.5`}></i>
                      {isEditMode ? 'Close Edit' : 'Edit Timetable'}
                    </button>
                  )}
                </div>

                {/* Home Button Row */}
                <div className="mt-1">
                  <Link to="/home" className="btn btn-outline-secondary btn-sm rounded-pill px-4 fw-semibold shadow-sm">
                    <i className="fa-solid fa-arrow-left me-1.5"></i> Back to Home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 1. Faculty Details & Course Mapping */}
        <div className="card shadow-sm rounded-4 p-4 mb-4 border-0 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold text-dark mb-1">
                <i className="fa-solid fa-chalkboard-user text-primary me-2"></i>
                Faculty Details & Course Mapping — {yearOrdinal} Year (Sec {activeSection})
              </h5>
              <p className="text-muted small mb-0">Click any staff card to highlight their assigned periods in the weekly timetable</p>
            </div>
          </div>

          <div className="row g-3">
            {staffList.map((item, index) => {
              const isSelected = selectedStaffCode === item.code;
              const imgUrl = getSubjectImage(item.code, item.subject);
              return (
                <div key={index} className="col-12 col-md-6 col-lg-4">
                  <div 
                    onClick={() => setSelectedStaffCode(isSelected ? null : item.code)}
                    className={`p-3 rounded-4 border transition-all cursor-pointer h-100 d-flex align-items-center gap-3 ${isSelected ? 'border-primary bg-primary bg-opacity-10 shadow-sm' : 'border-light bg-light hover-shadow'}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="position-relative flex-shrink-0">
                      <img 
                        src={imgUrl} 
                        alt={item.code} 
                        className={`rounded-circle shadow-sm ${isSelected ? 'border border-2 border-primary ring-2 ring-primary' : 'border border-1 border-light'}`}
                        style={{ width: '52px', height: '52px', objectFit: 'cover' }} 
                      />
                      <span 
                        className="position-absolute bottom-0 end-0 badge bg-dark text-white shadow-sm border border-light rounded-pill" 
                        style={{ fontSize: '0.55rem', transform: 'translate(10%, 10%)', padding: '2px 5px' }}
                      >
                        {item.code}
                      </span>
                    </div>

                    <div className="overflow-hidden">
                      <h6 className="fw-bold text-dark mb-0 text-truncate" title={item.name}>{item.name}</h6>
                      <p className="text-primary small mb-0 text-truncate" title={item.subject}>{item.subject}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Official Timetable Table */}
        <div className="card shadow-sm rounded-4 p-4 border-0 bg-white mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold text-dark mb-0">
                <i className="fa-solid fa-calendar-days text-primary me-2"></i>
                Official Time Table — {yearOrdinal} Year (Sec {activeSection})
              </h5>
              <p className="text-muted small mb-0">
                Class Advisor: <span className="fw-bold text-dark">{currentAdvisor}</span>
              </p>
            </div>

            {isEditMode && (
              <span className="badge bg-warning text-dark border border-warning px-3 py-2 rounded-pill fw-bold">
                <i className="fa-solid fa-pen-to-square me-1"></i> Edit Mode Active — Click any period slot to change subject
              </span>
            )}
          </div>

          <div className="table-responsive">
            <table className="table table-bordered align-middle text-center mb-0 small">
              <thead className="table-dark">
                <tr>
                  <th style={{ width: '110px' }}>Day</th>
                  <th>1<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>09:20 AM - 10:15 AM</span></th>
                  <th>2<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>10:15 AM - 11:10 AM</span></th>
                  <th className="bg-secondary text-white" style={{ width: '55px', fontSize: '0.7rem' }}>BREAK<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.62rem' }}>11:10-11:20</span></th>
                  <th>3<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>11:20 AM - 12:15 PM</span></th>
                  <th>4<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>12:15 PM - 01:10 PM</span></th>
                  <th className="bg-secondary text-white" style={{ width: '65px', fontSize: '0.7rem' }}>LUNCH<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.62rem' }}>01:10-02:00</span></th>
                  <th>5<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>02:00 PM - 02:50 PM</span></th>
                  <th>6<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>02:50 PM - 03:40 PM</span></th>
                  <th>7<br/><span className="fw-normal text-white-50" style={{ fontSize: '0.68rem' }}>03:40 PM - 04:30 PM</span></th>
                </tr>
              </thead>
              <tbody>
                {days.map((d, index) => {
                  const p1 = getPeriodSubjectCode(d, 0);
                  const p2 = getPeriodSubjectCode(d, 1);
                  const p3 = getPeriodSubjectCode(d, 2);
                  const p4 = getPeriodSubjectCode(d, 3);
                  const p5 = getPeriodSubjectCode(d, 4);
                  const p6 = getPeriodSubjectCode(d, 5);
                  const p7 = getPeriodSubjectCode(d, 6);

                  const isH = (code) => selectedStaffCode === code;

                  const renderCell = (code, colSpan, periodNum) => {
                    const isHighlight = isH(code);
                    return (
                      <td 
                        key={periodNum}
                        colSpan={colSpan > 1 ? colSpan : undefined} 
                        onClick={() => isEditMode ? openEditModal(d, periodNum) : openClassDetails(d, periodNum)}
                        className={`fw-semibold align-middle ${isHighlight ? 'bg-warning text-dark fw-bold shadow-sm' : ''} ${isEditMode ? 'border-primary position-relative hover-bg-light cursor-pointer' : 'p-0'}`}
                        style={{ cursor: 'pointer' }}
                        title={isEditMode ? `Click to change ${d} Period ${periodNum}` : `Open ${code} class details`}
                      >
                        {isEditMode ? (
                          <span>{code} <i className="fa-solid fa-pen text-primary ms-1.5" style={{ fontSize: '0.65rem', opacity: 0.7 }}></i></span>
                        ) : (
                          <button type="button" className="btn btn-link text-decoration-none w-100 h-100 py-3 px-2 fw-bold text-primary">
                            <span className="d-block">{code}</span>
                            <small className="d-block text-muted mt-1">
                              <i className="fa-solid fa-arrow-up-right-from-square me-1"></i>Class Details
                            </small>
                          </button>
                        )}
                      </td>
                    );
                  };

                  // Block 1 (Periods 1 & 2)
                  const block1 = (p1 === p2 && p1 !== 'FREE') ? (
                    renderCell(p1, 2, 1)
                  ) : (
                    <>
                      {renderCell(p1, 1, 1)}
                      {renderCell(p2, 1, 2)}
                    </>
                  );

                  // Block 2 (Periods 3 & 4)
                  const block2 = (p3 === p4 && p3 !== 'FREE') ? (
                    renderCell(p3, 2, 3)
                  ) : (
                    <>
                      {renderCell(p3, 1, 3)}
                      {renderCell(p4, 1, 4)}
                    </>
                  );

                  // Block 3 (Periods 5, 6, 7)
                  let block3;
                  if (p5 === p6 && p6 === p7 && p5 !== 'FREE') {
                    block3 = renderCell(p5, 3, 5);
                  } else if (p5 === p6 && p5 !== 'FREE') {
                    block3 = (
                      <>
                        {renderCell(p5, 2, 5)}
                        {renderCell(p7, 1, 7)}
                      </>
                    );
                  } else if (p6 === p7 && p6 !== 'FREE') {
                    block3 = (
                      <>
                        {renderCell(p5, 1, 5)}
                        {renderCell(p6, 2, 6)}
                      </>
                    );
                  } else {
                    block3 = (
                      <>
                        {renderCell(p5, 1, 5)}
                        {renderCell(p6, 1, 6)}
                        {renderCell(p7, 1, 7)}
                      </>
                    );
                  }

                  return (
                    <tr key={d}>
                      <td className="fw-bold bg-light text-dark">{d}</td>
                      {block1}
                      {index === 0 && (
                        <td rowSpan={5} className="bg-light text-muted fw-bold align-middle text-uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                          TEA
                        </td>
                      )}
                      {block2}
                      {index === 0 && (
                        <td rowSpan={5} className="bg-light text-muted fw-bold align-middle text-uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                          LUNCH
                        </td>
                      )}
                      {block3}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {selectedClass && (
        <div className="modal fade show d-block" tabIndex={-1}
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}>
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header bg-primary text-white rounded-top-4">
                <div>
                  <span className="badge bg-white text-primary rounded-pill mb-1">CLASS DETAILS</span>
                  <h5 className="modal-title fw-bold mb-0">{selectedClass.subject_name}</h5>
                </div>
                <button type="button" className="btn-close btn-close-white"
                  onClick={() => setSelectedClass(null)}></button>
              </div>

              <div className="modal-body p-4">
                <div className="row g-2 mb-4">
                  {[
                    ['Year', `${yearOrdinal} Year`],
                    ['Section', activeSection],
                    ['Subject', selectedClass.subject_name],
                    ['Faculty', selectedClass.faculty_name],
                    ['Period', `P${selectedClass.period_number}${selectedClass.period_time ? ` • ${selectedClass.period_time}` : ''}`],
                    ['Room', selectedClass.room_number]
                  ].map(([label, value]) => (
                    <div className="col-12 col-md-6 col-lg-4" key={label}>
                      <div className="border rounded-3 p-3 h-100 bg-light">
                        <div className="text-muted small">{label}</div>
                        <div className="fw-semibold text-dark mt-1">{value || 'Not set'}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  {['CAT 1', 'CAT 2', 'Cycle Test', 'Assignment', 'Seminar'].map(type => (
                    <button key={type} type="button"
                      className={`btn ${assessmentType === type ? 'btn-primary' : 'btn-outline-primary'} rounded-pill`}
                      onClick={() => { setAssessmentType(type); loadClassMarks(type); }}>
                      <i className="fa-solid fa-file-pen me-2"></i>Enter {type} Marks
                    </button>
                  ))}
                </div>

                {marksMessage && (
                  <div className={`alert alert-${marksMessage.type} py-2 rounded-3`}>
                    {marksMessage.text}
                  </div>
                )}

                {marksLoading && (
                  <div className="text-center py-4 text-muted">
                    <i className="fa-solid fa-spinner fa-spin me-2"></i>
                    Loading students and saved marks...
                  </div>
                )}

                {classRoster.length > 0 && !marksLoading && (
                  <div className="border rounded-4 p-3">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
                      <div>
                        <h6 className="fw-bold mb-1">{assessmentType} Marks</h6>
                        <small className="text-muted">Enter marks for {classRoster.length} students.</small>
                      </div>
                      <div>
                        <label className="form-label small fw-semibold mb-1">Maximum Marks</label>
                        <input type="number" min="1" className="form-control"
                          style={{ width: 120 }} value={maxMarks}
                          onChange={e => setMaxMarks(e.target.value)} />
                      </div>
                    </div>

                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Student</th>
                            <th>Register No.</th>
                            <th style={{ width: 150 }}>Mark</th>
                            <th>Remarks</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classRoster.map(student => (
                            <tr key={student.roll_number}>
                              <td className="fw-semibold">{student.student_name}</td>
                              <td>{student.roll_number}</td>
                              <td>
                                <input type="number" min="0" max={maxMarks}
                                  className="form-control form-control-sm"
                                  value={classMarks[student.roll_number] ?? ''}
                                  onChange={e => setClassMarks(prev => ({
                                    ...prev, [student.roll_number]: e.target.value
                                  }))} />
                              </td>
                              <td>
                                <input className="form-control form-control-sm"
                                  value={classRemarks[student.roll_number] ?? ''}
                                  placeholder="Optional"
                                  onChange={e => setClassRemarks(prev => ({
                                    ...prev, [student.roll_number]: e.target.value
                                  }))} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex justify-content-end mt-3">
                      <button type="button" className="btn btn-primary rounded-pill px-4"
                        onClick={saveClassMarks} disabled={marksSaving}>
                        <i className="fa-solid fa-floppy-disk me-2"></i>
                        {marksSaving ? 'Saving...' : 'Save Marks'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Slot Subject Selector Modal */}
      {editSlot && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header bg-dark text-white rounded-top-4 py-3">
                <h6 className="modal-title fw-bold">
                  <i className="fa-solid fa-pen-to-square me-2 text-primary"></i>
                  Change Period Subject — {editSlot.day} (Period {editSlot.periodNum})
                </h6>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setEditSlot(null)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="mb-3">
                  <label className="form-label fw-bold small text-muted">Select {yearOrdinal} Year Subject</label>
                  <select 
                    className="form-select rounded-3 py-2.5 fw-bold text-primary"
                    value={editSlot.subjectCode}
                    onChange={(e) => {
                      const newCode = e.target.value;
                      const matched = staffList.find(s => s.code === newCode);
                      setEditSlot({
                        ...editSlot,
                        subjectCode: newCode,
                        subjectName: matched?.subject || (newCode === 'FREE' ? 'Free Period' : newCode),
                        facultyName: matched?.name || (newCode === 'FREE' ? 'N/A' : 'Faculty Staff')
                      });
                    }}
                  >
                    {staffList.map((s, idx) => (
                      <option key={idx} value={s.code}>{s.code} — {s.subject} ({s.name})</option>
                    ))}
                    <option value="C/L/S">C/L/S — Communication & Life Skills</option>
                    <option value="COI">COI — Constitution of India</option>
                    <option value="FREE">FREE — Free Period</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold small text-muted">Subject Title</label>
                  <input 
                    type="text" 
                    className="form-control rounded-3 bg-light" 
                    value={editSlot.subjectName}
                    onChange={(e) => setEditSlot({ ...editSlot, subjectName: e.target.value })}
                  />
                </div>

                <div className="mb-0">
                  <label className="form-label fw-bold small text-muted">Assigned Faculty Staff</label>
                  <input 
                    type="text" 
                    className="form-control rounded-3 bg-light" 
                    value={editSlot.facultyName}
                    onChange={(e) => setEditSlot({ ...editSlot, facultyName: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer bg-light rounded-bottom-4 py-2.5">
                <button 
                  type="button" 
                  className="btn btn-outline-secondary rounded-pill px-4 btn-sm" 
                  onClick={() => setEditSlot(null)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary rounded-pill px-4 btn-sm fw-bold shadow-sm" 
                  onClick={handleSaveSlot}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-floppy-disk me-1.5"></i> Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
