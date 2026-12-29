import { Link } from 'react-router-dom';
import {
  LayoutDashboard, CalendarCheck, Award, BookOpen, UserCircle,
  CheckCircle2, XCircle, ArrowRight, GraduationCap,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/useAuth';
import { STORAGE_KEYS, getList } from '../utils/storage';
import { getStudentAcademics, gradeOf } from '../utils/academics';

export default function StudentDashboard() {
  const { user } = useAuth();
  const student = getList(STORAGE_KEYS.students).find((s) => s.id === user?.studentId);

  if (!student) {
    return (
      <div className="page">
        <div className="page-header"><div><h1>Student Dashboard</h1><p>No student record is linked to this account.</p></div></div>
        <div className="card"><p className="confirm-text">Contact your administrator to link your account to a student record.</p></div>
      </div>
    );
  }

  const {
    course, attendance, present, absent, percentage,
    marks, totalObtained, totalMax, resultPct,
  } = getStudentAcademics(student);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Student Dashboard</h1>
          <p>Welcome, {student.name}! Here is your academic overview.</p>
        </div>
        <Link className="btn-secondary" to="/profile"><UserCircle size={17} /> View Profile</Link>
      </div>

      <div className="stats-grid">
        <StatCard icon={CalendarCheck} label="Attendance" value={`${percentage}%`} color={{ bg: '#e8f0ff', fg: '#2563eb' }} sub={`${present} present / ${absent} absent`} />
        <StatCard icon={Award} label="Overall Marks" value={`${resultPct}%`} color={{ bg: '#e6f7f4', fg: '#0d9488' }} sub={`${totalObtained} / ${totalMax} marks`} />
        <StatCard icon={BookOpen} label="Course" value={course?.code || '—'} color={{ bg: '#eef0ff', fg: '#4f46e5' }} sub={student.course} />
        <StatCard icon={GraduationCap} label="Current Year" value={student.year} color={{ bg: '#fff1e6', fg: '#ea580c' }} sub={student.id} />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div><h3>Course Details</h3><p>Your enrolled program</p></div>
            <BookOpen size={20} className="muted-icon" />
          </div>
          <div className="course-detail">
            <h4>{course?.name || student.course}</h4>
            <p>{course?.description || 'No description available.'}</p>
            <div className="detail-rows">
              <div><span>Course Code</span><strong>{course?.code || '—'}</strong></div>
              <div><span>Department</span><strong>{course?.department || '—'}</strong></div>
              <div><span>Duration</span><strong>{course?.duration || '—'}</strong></div>
              <div><span>Instructor</span><strong>{course?.teacher || 'Unassigned'}</strong></div>
              <div><span>Year</span><strong>{student.year}</strong></div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div><h3>Attendance Overview</h3><p>Your attendance percentage & history</p></div>
            <CalendarCheck size={20} className="muted-icon" />
          </div>
          <div className="attendance-circle-wrap">
            <div className="pct-ring" style={{ '--pct': `${percentage}%` }}>
              <div className="pct-ring-inner"><strong>{percentage}%</strong><small>Attendance</small></div>
            </div>
            <div className="att-breakdown">
              <div className="mini-stat green"><CheckCircle2 size={17} /> Present: <strong>{present}</strong></div>
              <div className="mini-stat red"><XCircle size={17} /> Absent: <strong>{absent}</strong></div>
              <div className="mini-stat blue"><CalendarCheck size={17} /> Total Days: <strong>{attendance.length}</strong></div>
            </div>
          </div>
          {attendance.length > 0 && (
            <div className="table-wrap" style={{ marginTop: 18 }}>
              <table className="data-table">
                <thead><tr><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {attendance.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td>{r.date}</td>
                      <td><span className={`badge ${r.status === 'Present' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div><h3>Marks & Results</h3><p>Subject-wise performance</p></div>
          <div className="result-summary"><Award size={18} /> Overall: <strong>{totalObtained}/{totalMax} ({resultPct}%, {gradeOf(resultPct)})</strong></div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Subject</th><th>Max Marks</th><th>Obtained</th><th>Percentage</th><th>Grade</th><th>Result</th></tr></thead>
            <tbody>
              {marks.map((m) => {
                const pct = Math.round((m.marks / m.max) * 100);
                return (
                  <tr key={m.subject}>
                    <td><strong>{m.subject}</strong></td>
                    <td>{m.max}</td>
                    <td>{m.marks}</td>
                    <td><div className="pct-cell"><div className="progress-track small"><div className="progress-fill" style={{ width: `${pct}%` }} /></div><span>{pct}%</span></div></td>
                    <td><span className="badge badge-blue">{gradeOf(pct)}</span></td>
                    <td><span className={`badge ${pct >= 40 ? 'badge-green' : 'badge-red'}`}>{pct >= 40 ? 'Pass' : 'Fail'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="quick-link-row">
          <Link to="/profile" className="quick-link"><UserCircle size={16} /> View Personal Profile <ArrowRight size={15} /></Link>
          <Link to="/student" className="quick-link"><LayoutDashboard size={16} /> Dashboard Home <ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
