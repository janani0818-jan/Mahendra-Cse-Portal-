import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const assessmentTypes = ['CAT 1', 'CAT 2', 'Cycle Test', 'Assignment', 'Seminar'];

export const FacultyAcademicWorkspace = () => {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [selected, setSelected] = useState(null);
  const [assessmentType, setAssessmentType] = useState('CAT 1');
  const [maxMarks, setMaxMarks] = useState(50);
  const [roster, setRoster] = useState([]);
  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const facultySearch = user?.full_name || user?.username || '';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const loadTimetable = async () => {
    if (!facultySearch) return;
    setLoading(true);
    try {
      const res = await api.get(`/academic/timetable/staff/${encodeURIComponent(facultySearch)}`);
      setTimetable(res.data || []);
    } catch (e) {
      setTimetable([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTimetable(); }, [facultySearch]);

  const grouped = useMemo(() => {
    const map = {};
    timetable.forEach(entry => {
      const key = `${entry.year_num}-${entry.section_code}`;
      if (!map[key]) map[key] = { year: entry.year_num, section: entry.section_code, entries: [] };
      map[key].entries.push(entry);
    });
    return Object.values(map);
  }, [timetable]);

  const openClass = (entry) => {
    setSelected(entry);
    setMessage(null);
    setRoster([]);
    setMarks({});
    setRemarks({});
  };

  const openMarks = async (type = assessmentType) => {
    if (!selected) return;
    setAssessmentType(type);
    setMessage(null);
    try {
      const rosterRes = await api.get(
        `/students/class-roster?year=${selected.year_num}&section=${encodeURIComponent(selected.section_code)}`
      );
      setRoster(rosterRes.data || []);

      const marksRes = await api.get('/assessments/class-marks', {
        params: {
          year_num: selected.year_num,
          section_code: selected.section_code,
          subject_code: selected.subject_code || undefined,
          subject_name: selected.subject_name,
          assessment_type: type
        }
      });

      const markMap = {};
      const remarkMap = {};
      (marksRes.data || []).forEach(m => {
        markMap[m.student_roll_number] = m.marks_obtained ?? '';
        remarkMap[m.student_roll_number] = m.remarks || '';
      });

      setMarks(markMap);
      setRemarks(remarkMap);
      if (marksRes.data?.length) setMaxMarks(marksRes.data[0].max_marks || 50);
    } catch (e) {
      setMessage({ type: 'danger', text: 'Unable to load the class roster or saved marks.' });
    }
  };

  const saveMarks = async () => {
    if (!selected) return;

    const invalid = roster.some(student => {
      const value = marks[student.roll_number];
      return value !== '' && value != null && (Number(value) < 0 || Number(value) > Number(maxMarks));
    });

    if (invalid) {
      setMessage({ type: 'danger', text: `Marks must be between 0 and ${maxMarks}.` });
      return;
    }

    setSaving(true);
    try {
      await api.post('/assessments/class-marks', {
        year_num: selected.year_num,
        section_code: selected.section_code,
        subject_code: selected.subject_code,
        subject_name: selected.subject_name,
        assessment_type: assessmentType,
        max_marks: Number(maxMarks),
        assessment_date: new Date().toISOString().slice(0, 10),
        marks: roster.map(student => ({
          student_roll_number: student.roll_number,
          student_name: student.student_name,
          marks_obtained:
            marks[student.roll_number] === '' || marks[student.roll_number] == null
              ? null
              : Number(marks[student.roll_number]),
          remarks: remarks[student.roll_number] || null
        }))
      });
      setMessage({ type: 'success', text: `${assessmentType} marks saved successfully.` });
    } catch (e) {
      setMessage({ type: 'danger', text: e.response?.data?.detail || 'Could not save marks.' });
    } finally {
      setSaving(false);
    }
  };

  const dayEntries = timetable.filter(
    e => e.day_of_week?.toLowerCase() === today.toLowerCase()
  );

  const assessmentButton = (type, icon) => (
    <button
      type="button"
      className={`btn rounded-3 text-start p-3 border ${
        assessmentType === type && roster.length ? 'btn-primary' : 'btn-outline-primary'
      }`}
      onClick={() => openMarks(type)}
    >
      <i className={`${icon} me-2`}></i>
      <span className="fw-semibold">{type === 'CAT 1' || type === 'CAT 2' ? `Enter ${type} Marks` : `Enter ${type} Marks`}</span>
      <small className="d-block mt-1 opacity-75">Open student mark entry</small>
    </button>
  );

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 mb-2">
            FACULTY ACADEMICS
          </span>
          <h4 className="fw-bold text-dark mb-1">
            <i className="fa-solid fa-calendar-days text-primary me-2"></i>
            My Timetable & Marks
          </h4>
          <p className="text-muted small mb-0">
            Click any subject in the timetable to open its class details and enter marks.
          </p>
        </div>
        <button className="btn btn-outline-primary btn-sm rounded-pill" onClick={loadTimetable} disabled={loading}>
          <i className="fa-solid fa-rotate me-1"></i>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type} py-2 rounded-3 small`}>
          {message.text}
        </div>
      )}

      <div className="mb-4">
        <h6 className="fw-bold text-dark mb-2">Today's Classes — {today}</h6>
        <div className="row g-2">
          {dayEntries.length ? dayEntries.map(entry => (
            <div className="col-12 col-md-6 col-xl-4" key={entry.id}>
              <button
                type="button"
                className="w-100 text-start border rounded-3 bg-light p-3"
                onClick={() => openClass(entry)}
              >
                <div className="d-flex justify-content-between gap-2">
                  <span className="badge bg-dark rounded-pill">P{entry.period_number}</span>
                  <span className="small text-muted">{entry.period_time || ''}</span>
                </div>
                <div className="fw-bold text-dark mt-2">{entry.subject_name}</div>
                <div className="small text-secondary">
                  Year {entry.year_num} • Section {entry.section_code} • {entry.room_number || 'Room not set'}
                </div>
                <div className="small text-primary fw-semibold mt-2">
                  <i className="fa-solid fa-arrow-right me-1"></i>Open Class Details
                </div>
              </button>
            </div>
          )) : (
            <div className="text-muted small">No classes found for today.</div>
          )}
        </div>
      </div>

      <h6 className="fw-bold text-dark mb-2">Section Timetables</h6>
      {grouped.length === 0 && (
        <div className="text-muted small py-3">No timetable entries are assigned to this faculty account yet.</div>
      )}

      <div className="accordion" id="facultySections">
        {grouped.map(group => (
          <div className="accordion-item border rounded-3 mb-2" key={`${group.year}-${group.section}`}>
            <h2 className="accordion-header">
              <button
                className="accordion-button collapsed fw-semibold"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target={`#section-${group.year}-${group.section}`}
              >
                Year {group.year} — Section {group.section}
                <span className="badge bg-primary ms-2">{group.entries.length} periods</span>
              </button>
            </h2>

            <div id={`section-${group.year}-${group.section}`} className="accordion-collapse collapse">
              <div className="accordion-body p-3">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                  <div>
                    <span className="fw-bold text-dark">Weekly Timetable</span>
                    <span className="text-muted small ms-2">Click a subject to open Class Details.</span>
                  </div>
                  <span className="badge bg-light text-primary border rounded-pill">
                    CAT 1 • CAT 2 • Cycle Test • Assignment • Seminar
                  </span>
                </div>

                <div className="table-responsive mb-3">
                  <table className="table table-bordered table-sm align-middle text-center mb-0">
                    <thead className="table-light">
                      <tr>
                        <th style={{ minWidth: 95 }}>Day</th>
                        {[1, 2, 3, 4, 5, 6, 7].map(p => (
                          <th key={p} style={{ minWidth: 150 }}>P{p}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                        <tr key={day}>
                          <td className="fw-bold bg-light">{day}</td>
                          {[1, 2, 3, 4, 5, 6, 7].map(period => {
                            const entry = group.entries.find(
                              e =>
                                e.day_of_week?.toLowerCase() === day.toLowerCase() &&
                                Number(e.period_number) === period
                            );

                            return (
                              <td key={`${day}-${period}`} className={entry ? 'bg-white p-1' : 'bg-light'}>
                                {entry ? (
                                  <button
                                    type="button"
                                    className="w-100 border-0 bg-transparent text-center p-2 rounded-2"
                                    onClick={() => openClass(entry)}
                                    title={`Open ${entry.subject_name} class details`}
                                  >
                                    <div className="fw-semibold text-primary small">{entry.subject_name}</div>
                                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                                      {entry.period_time || `Period ${period}`}
                                    </div>
                                    <div className="small text-primary mt-1">
                                      <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </div>
                                  </button>
                                ) : (
                                  <span className="text-muted" style={{ fontSize: '0.72rem' }}>—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Day</th><th>Period</th><th>Time</th><th>Subject</th><th>Room</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.entries.map(entry => (
                        <tr
                          key={`list-${entry.id}`}
                          role="button"
                          onClick={() => openClass(entry)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td>{entry.day_of_week}</td>
                          <td>P{entry.period_number}</td>
                          <td>{entry.period_time || '-'}</td>
                          <td className="fw-semibold text-primary">{entry.subject_name}</td>
                          <td>{entry.room_number || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="mt-4 border rounded-4 p-4 bg-light">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
            <div>
              <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill mb-2">
                CLASS DETAILS
              </span>
              <h4 className="fw-bold text-dark mb-1">{selected.subject_name}</h4>
              <div className="small text-muted">
                Year {selected.year_num} • Section {selected.section_code} • Period {selected.period_number}
                {selected.period_time ? ` • ${selected.period_time}` : ''}
              </div>
              <div className="small text-muted mt-1">
                Faculty: {selected.faculty_name || facultySearch} • {selected.room_number || 'Room not set'}
              </div>
            </div>
            <button
              className="btn btn-sm btn-outline-secondary rounded-circle"
              onClick={() => { setSelected(null); setRoster([]); setMessage(null); }}
              title="Close class details"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-6 col-lg-3">{assessmentButton('CAT 1', 'fa-solid fa-file-pen')}</div>
            <div className="col-12 col-md-6 col-lg-3">{assessmentButton('CAT 2', 'fa-solid fa-file-pen')}</div>
            <div className="col-12 col-md-6 col-lg-3">{assessmentButton('Cycle Test', 'fa-solid fa-clipboard-check')}</div>
            <div className="col-12 col-md-6 col-lg-3">{assessmentButton('Assignment', 'fa-solid fa-book-open')}</div>
            <div className="col-12 col-md-6 col-lg-3">{assessmentButton('Seminar', 'fa-solid fa-presentation-screen')}</div>
          </div>

          {roster.length > 0 && (
            <div className="border rounded-4 bg-white p-3">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h5 className="fw-bold text-dark mb-1">{assessmentType} Marks</h5>
                  <div className="small text-muted">
                    {selected.subject_name} • Year {selected.year_num} • Section {selected.section_code}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <div>
                    <label className="form-label small fw-semibold mb-1">Maximum Marks</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control form-control-sm"
                      value={maxMarks}
                      onChange={e => setMaxMarks(e.target.value)}
                      style={{ width: 110 }}
                    />
                  </div>
                </div>
              </div>

              <div className="table-responsive" style={{ maxHeight: 430 }}>
                <table className="table table-sm align-middle bg-white mb-0">
                  <thead className="table-light sticky-top">
                    <tr>
                      <th>Student</th>
                      <th>Register No.</th>
                      <th style={{ width: 150 }}>Mark</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.map(student => (
                      <tr key={student.roll_number}>
                        <td className="fw-semibold">{student.student_name}</td>
                        <td>{student.roll_number}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max={maxMarks}
                            className="form-control form-control-sm"
                            value={marks[student.roll_number] ?? ''}
                            onChange={e =>
                              setMarks(prev => ({ ...prev, [student.roll_number]: e.target.value }))
                            }
                            placeholder={`0–${maxMarks}`}
                          />
                        </td>
                        <td>
                          <input
                            className="form-control form-control-sm"
                            placeholder="Optional"
                            value={remarks[student.roll_number] ?? ''}
                            onChange={e =>
                              setRemarks(prev => ({ ...prev, [student.roll_number]: e.target.value }))
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-flex justify-content-end mt-3">
                <button
                  className="btn btn-primary rounded-pill px-4"
                  onClick={saveMarks}
                  disabled={saving}
                >
                  <i className="fa-solid fa-floppy-disk me-2"></i>
                  {saving ? 'Saving...' : 'Save Marks'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
