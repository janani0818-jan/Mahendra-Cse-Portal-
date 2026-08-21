/**
 * AI Task Complexity & Priority NLP Analyzer
 * Evaluates academic, administrative, technical, and general tasks
 * and classifies them into: 'Easy' | 'Medium' | 'Hard'
 */
export const analyzeTaskComplexity = (title = '', description = '') => {
  const text = `${title} ${description}`.toLowerCase().trim();
  if (!text) {
    return {
      complexity: 'Easy',
      badgeClass: 'bg-success bg-opacity-10 text-success border-success border-opacity-25',
      icon: 'fa-solid fa-bolt',
      label: 'Easy',
      reason: 'Quick simple task'
    };
  }

  // 1. High Complexity / Hard Task Patterns (Accreditations, Research, Governance, Infrastructure, Audits)
  const hardKeywords = [
    'nba', 'naac', 'nirf', 'aicte', 'anna university', 'affiliation', 'audit', 'accreditation',
    'curriculum', 'board of studies', 'bos', 'obe', 'outcome based education', 'syllabus redesign',
    'research paper', 'scopus', 'sci journal', 'ieee', 'patent', 'grant', 'dst', 'drdo', 'funded project',
    'conference', 'organize conference', 'symposium', 'international conference', 'mou',
    'infrastructure', 'server migration', 'database overhaul', 'deploy erp', 'appraisal review',
    'budget proposal', 'annual report', 'policy document', 'hackathon lead', 'center of excellence'
  ];

  // 2. Medium Complexity Keywords (Course materials, assessments, evaluations, mentoring, semester events)
  const mediumKeywords = [
    'question paper', 'internal exam', 'evaluate', 'answer script', 'correct papers', 'evaluation',
    'lab manual', 'lesson plan', 'course file', 'co-po', 'co po mapping', 'attainment',
    'mentor', 'mentoring', 'counseling', 'class committee', 'parent meeting', 'ptm',
    'guest lecture', 'mini project', 'project review', 'viva', 'seminar',
    'workshop', 'value added course', 'vac', 'industrial visit', 'placement training',
    'mock interview', 'minutes of meeting', 'mom', 'lab maintenance', 'timetable prep', 'review lab syllabus'
  ];

  // 3. Low Complexity / Easy Task Patterns (Quick submissions, communications, greetings, routine checks)
  const easyKeywords = [
    'hi', 'hello', 'hey', 'test', 'ping', 'send', 'send me', 'send report', 'send me your report', 'submit report',
    'share link', 'forward', 'forward email', 'check mail', 'status update', 'attendance', 'mark attendance',
    'verify attendance', 'enter marks', 'sign', 'sign register', 'sign circular', 'circular acknowledge',
    'remind', 'inform', 'fill form', 'google form', 'upload photo', 'profile update', 'print', 'collect form',
    'bring file', 'quick reminder', 'daily log', 'notify', 'share document', 'reply', 'review report', 'call', 'note', 'message'
  ];

  let hardScore = 0;
  let mediumScore = 0;
  let easyScore = 0;

  hardKeywords.forEach(kw => {
    if (text.includes(kw)) hardScore += 3;
  });

  mediumKeywords.forEach(kw => {
    if (text.includes(kw)) mediumScore += 2;
  });

  easyKeywords.forEach(kw => {
    if (text === kw || text.includes(kw)) easyScore += 2.5;
  });

  const words = text.split(/\s+/).length;
  // Very short phrases (<= 3 words) without hard/medium keywords are inherently Easy
  if (words <= 3 && hardScore === 0 && mediumScore === 0) {
    easyScore += 5;
  } else if (words <= 5 && (text.startsWith('send') || text.startsWith('check') || text.startsWith('fill') || text.startsWith('share') || text.startsWith('submit') || text.startsWith('bring') || text.startsWith('hi') || text.startsWith('hello'))) {
    easyScore += 3;
  }

  // Final Decision Rules
  if (hardScore > 0 && hardScore >= mediumScore && hardScore >= easyScore) {
    return {
      complexity: 'Hard',
      badgeClass: 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25',
      icon: 'fa-solid fa-fire',
      label: 'Hard',
      reason: 'High complexity task requiring strategic institutional/research effort'
    };
  }

  if (mediumScore > 0 && mediumScore > easyScore) {
    return {
      complexity: 'Medium',
      badgeClass: 'bg-warning bg-opacity-10 text-warning-emphasis border-warning border-opacity-25',
      icon: 'fa-solid fa-layer-group',
      label: 'Medium',
      reason: 'Standard semester / academic deliverable'
    };
  }

  // Default to Easy for short/routine/general tasks
  return {
    complexity: 'Easy',
    badgeClass: 'bg-success bg-opacity-10 text-success border-success border-opacity-25',
    icon: 'fa-solid fa-bolt',
    label: 'Easy',
    reason: 'Quick routine task'
  };
};
