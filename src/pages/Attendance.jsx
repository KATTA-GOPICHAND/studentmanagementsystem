import { useState } from 'react';
import { CalendarCheck, CheckCircle2, XCircle, Save, Trash2, Search } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { STORAGE_KEYS, getList, setList, uid } from '../utils/storage';

const today = new Date().toISOString().slice(0, 10);
const draftForDate = (records, date) => {
  const map = {};
  records.filter((r) => r.date === date).forEach((r) => { map[r.studentId] = r.status; });
  return map;
};

export default function Attendance() {
  const [date, setDate] = useState(today);
  const [students] = useState(() => getList(STORAGE_KEYS.students));
  const [records, setRecords] = useState(() => getList(STORAGE_KEYS.attendance));
  const [draft, setDraft] = useState(() => draftForDate(getList(STORAGE_KEYS.attendance), today));
  const [query, setQuery] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const handleDateChange = (newDate) => {
    setDate(newDate);
    setDraft(draftForDate(records, newDate));
    setSavedMsg('');
  };

  const filteredStudents = students.filter((s) =>
    [s.name, s.id, s.course].some((v) => (v || '').toLowerCase().includes(query.toLowerCase()))
  );

  const saveAttendance = () => {
    const others = records.filter((r) => r.date !== date);
    const next = [
      ...others,
      ...students
        .filter((s) => draft[s.id])
        .map((s) => ({
          id: records.find((r) => r.date === date && r.studentId === s.id)?.id || uid('A'),
          studentId: s.id,
          studentName: s.name,
          course: s.course,
          date,
          status: draft[s.id],
        })),
    ];
    setRecords(setList(STORAGE_KEYS.attendance, next));
    setSavedMsg('Attendance saved successfully.');
  };

  const deleteRecord = (id) => {
    const next = setList(STORAGE_KEYS.attendance, records.filter((r) => r.id !== id));
    setRecords(next);
    setDraft(draftForDate(next, date));
  };

  const presentCount = Object.values(draft).filter((v) => v === 'Present').length;
  const absentCount = Object.values(draft).filter((v) => v === 'Absent').length;
  const markedCount = presentCount + absentCount;
  const dayRate = markedCount ? Math.round((presentCount / markedCount) * 100) : 0;

  const percentageFor = (studentId) => {
    const recs = records.filter((r) => r.studentId === studentId);
    if (!recs.length) return 0;
    return Math.round((recs.filter((r) => r.status === 'Present').length / recs.length) * 100);
  };

  const recentRecords = [...records].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 10);

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Attendance Management</h1><p>Mark daily attendance and track percentages.</p></div>
      </div>

      <div className="card">
        <div className="table-toolbar">
          <div className="date-filter">
            <label htmlFor="att-date">Select Date</label>
            <input id="att-date" type="date" value={date} onChange={(e) => handleDateChange(e.target.value)} />
          </div>
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Filter students..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={saveAttendance} disabled={!markedCount}><Save size={17} /> Save Attendance</button>
        </div>

        {savedMsg && <div className="success-banner">{savedMsg}</div>}

        <div className="att-summary-row">
          <div className="mini-stat green"><CheckCircle2 size={18} /> <span>Present: <strong>{presentCount}</strong></span></div>
          <div className="mini-stat red"><XCircle size={18} /> <span>Absent: <strong>{absentCount}</strong></span></div>
          <div className="mini-stat blue"><CalendarCheck size={18} /> <span>Day Attendance: <strong>{dayRate}%</strong></span></div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Overall %</th><th className="right">Mark Attendance</th></tr></thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td><span className="id-tag">{s.id}</span></td>
                  <td><div className="cell-user"><span className="avatar avatar-xs">{s.name.charAt(0).toUpperCase()}</span><strong>{s.name}</strong></div></td>
                  <td>{s.course}</td>
                  <td>
                    <div className="pct-cell">
                      <div className="progress-track small"><div className="progress-fill" style={{ width: `${percentageFor(s.id)}%` }} /></div>
                      <span>{percentageFor(s.id)}%</span>
                    </div>
                  </td>
                  <td className="right">
                    <div className="action-group">
                      <button className={`mark-btn present ${draft[s.id] === 'Present' ? 'selected' : ''}`} onClick={() => setDraft({ ...draft, [s.id]: 'Present' })}><CheckCircle2 size={16} /> Present</button>
                      <button className={`mark-btn absent ${draft[s.id] === 'Absent' ? 'selected' : ''}`} onClick={() => setDraft({ ...draft, [s.id]: 'Absent' })}><XCircle size={16} /> Absent</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filteredStudents.length && <EmptyState icon={CalendarCheck} title="No students to mark" message="Add students first or adjust the filter." />}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div><h3>Attendance Records</h3><p>Recent marked entries across all dates</p></div><span className="count-pill">{records.length} total</span></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Status</th><th className="right">Action</th></tr></thead>
            <tbody>
              {recentRecords.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td><strong>{r.studentName}</strong></td>
                  <td>{r.course}</td>
                  <td><span className={`badge ${r.status === 'Present' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                  <td className="right"><button className="icon-btn danger" title="Delete record" onClick={() => deleteRecord(r.id)}><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recentRecords.length && <EmptyState icon={CalendarCheck} title="No attendance records" message="Mark attendance above to create records." />}
        </div>
      </div>
    </div>
  );
}
