import { Users, GraduationCap, BookOpen, CalendarCheck, CheckCircle2, XCircle, Activity, ArrowUpRight } from 'lucide-react';
import StatCard from '../components/StatCard';
import { STORAGE_KEYS, getList } from '../utils/storage';

export default function Dashboard() {
  const students = getList(STORAGE_KEYS.students);
  const teachers = getList(STORAGE_KEYS.teachers);
  const courses = getList(STORAGE_KEYS.courses);
  const attendance = getList(STORAGE_KEYS.attendance);

  const present = attendance.filter((a) => a.status === 'Present').length;
  const absent = attendance.filter((a) => a.status === 'Absent').length;
  const rate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;

  const activities = [
    ...students.slice(-2).map((s) => ({ icon: Users, text: `Student ${s.name} added`, time: 'Recently', color: 'blue' })),
    ...teachers.slice(-1).map((t) => ({ icon: GraduationCap, text: `Teacher ${t.name} joined`, time: 'Recently', color: 'teal' })),
    ...courses.slice(-1).map((c) => ({ icon: BookOpen, text: `Course ${c.name} updated`, time: 'Recently', color: 'indigo' })),
    ...attendance.slice(-2).map((a) => ({ icon: CalendarCheck, text: `Attendance marked for ${a.studentName} (${a.status})`, time: a.date, color: a.status === 'Present' ? 'green' : 'red' })),
  ].slice(0, 6);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your institution at a glance.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Users} label="Total Students" value={students.length} color={{ bg: '#e8f0ff', fg: '#2563eb' }} sub="Enrolled learners" />
        <StatCard icon={GraduationCap} label="Total Teachers" value={teachers.length} color={{ bg: '#e6f7f4', fg: '#0d9488' }} sub="Faculty members" />
        <StatCard icon={BookOpen} label="Total Courses" value={courses.length} color={{ bg: '#eef0ff', fg: '#4f46e5' }} sub="Active programs" />
        <StatCard icon={CalendarCheck} label="Attendance Rate" value={`${rate}%`} color={{ bg: '#fff1e6', fg: '#ea580c' }} sub={`${present} present / ${absent} absent`} />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3>Attendance Statistics</h3>
              <p>Present vs absent records</p>
            </div>
            <CalendarCheck size={20} className="muted-icon" />
          </div>
          <div className="att-stats">
            <div className="att-stat-box present">
              <CheckCircle2 size={22} />
              <div><strong>{present}</strong><span>Present</span></div>
            </div>
            <div className="att-stat-box absent">
              <XCircle size={22} />
              <div><strong>{absent}</strong><span>Absent</span></div>
            </div>
          </div>
          <div className="progress-label"><span>Overall Attendance</span><strong>{rate}%</strong></div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${rate}%` }} /></div>
          <div className="bar-legend"><span><i className="dot green" /> Present {rate}%</span><span><i className="dot red" /> Absent {100 - rate}%</span></div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3>Recent Activities</h3>
              <p>Latest actions across the system</p>
            </div>
            <Activity size={20} className="muted-icon" />
          </div>
          <ul className="activity-list">
            {activities.map((a, i) => (
              <li key={i}>
                <span className={`activity-icon ${a.color}`}><a.icon size={16} /></span>
                <div className="activity-text"><strong>{a.text}</strong><span>{a.time}</span></div>
                <ArrowUpRight size={15} className="activity-arrow" />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div><h3>Course Enrollment</h3><p>Students per course</p></div>
        </div>
        <div className="enroll-grid">
          {courses.map((c) => {
            const count = students.filter((s) => s.course === c.name).length;
            const pct = students.length ? Math.round((count / students.length) * 100) : 0;
            return (
              <div key={c.id} className="enroll-item">
                <div className="progress-label"><span>{c.name}</span><strong>{count} students</strong></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
