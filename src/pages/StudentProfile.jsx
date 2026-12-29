import { BookOpen, CalendarCheck, Award, Mail, Phone, MapPin, Calendar, IdCard, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { STORAGE_KEYS, getList } from '../utils/storage';
import { getStudentAcademics, gradeOf } from '../utils/academics';

export default function StudentProfile() {
  const { user } = useAuth();
  const students = getList(STORAGE_KEYS.students);
  const student = students.find((s) => s.id === user?.studentId);

  if (user?.role === 'admin' || !student) {
    return (
      <div className="page">
        <div className="page-header"><div><h1>My Profile</h1><p>Account information</p></div></div>
        <div className="card profile-card">
          <div className="profile-banner" />
          <div className="profile-top">
            <div className="avatar avatar-xl">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div><h2>{user?.name}</h2><p>Administrator · EduManage</p></div>
          </div>
          <div className="info-grid">
            <div className="info-item"><Mail size={18} /><div><small>Email</small><strong>{user?.email}</strong></div></div>
            <div className="info-item"><IdCard size={18} /><div><small>Role</small><strong>Admin</strong></div></div>
          </div>
        </div>
      </div>
    );
  }

  const {
    course, attendance, present, absent, percentage,
    marks, totalObtained, totalMax, resultPct,
  } = getStudentAcademics(student);

  return (
    <div className="page">
      <div className="page-header"><div><h1>Student Profile</h1><p>Your academic overview and performance.</p></div></div>

      <div className="card profile-card">
        <div className="profile-banner" />
        <div className="profile-top">
          <div className="avatar avatar-xl">{student.name.charAt(0).toUpperCase()}</div>
          <div className="profile-top-text">
            <h2>{student.name}</h2>
            <p>{student.id} · {student.course} · {student.year}</p>
            <span className={`badge ${student.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{student.status}</span>
          </div>
        </div>
        <div className="info-grid">
          <div className="info-item"><Mail size={18} /><div><small>Email</small><strong>{student.email}</strong></div></div>
          <div className="info-item"><Phone size={18} /><div><small>Phone</small><strong>{student.phone}</strong></div></div>
          <div className="info-item"><Calendar size={18} /><div><small>Date of Birth</small><strong>{student.dob || '—'}</strong></div></div>
          <div className="info-item"><MapPin size={18} /><div><small>Address</small><strong>{student.address || '—'}</strong></div></div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card">
          <div className="card-header"><div><h3>Course Details</h3><p>Enrolled program</p></div><BookOpen size={20} className="muted-icon" /></div>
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
        </div>

        <div className="card">
          <div className="card-header"><div><h3>Attendance</h3><p>Overall attendance percentage</p></div><CalendarCheck size={20} className="muted-icon" /></div>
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
        </div>
      </div>

      <div className="card">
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
                    <td>
                      <div className="pct-cell"><div className="progress-track small"><div className="progress-fill" style={{ width: `${pct}%` }} /></div><span>{pct}%</span></div>
                    </td>
                    <td><span className="badge badge-blue">{gradeOf(pct)}</span></td>
                    <td><span className={`badge ${pct >= 40 ? 'badge-green' : 'badge-red'}`}>{pct >= 40 ? 'Pass' : 'Fail'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
