import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, X, Save, FileText } from 'lucide-react';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/useAuth';
import { ROLE_NAV } from '../utils/navigation';
import {
  STORAGE_KEYS, getList, addItem, updateItem, deleteItem, setList, uid, ROLE_PASSWORDS,
} from '../utils/storage';

const today = () => new Date().toISOString().slice(0, 10);
const studentOptions = () => getList(STORAGE_KEYS.students).map((s) => ({ value: s.id, label: `${s.name} (${s.id})` }));
const teacherOptions = () => getList(STORAGE_KEYS.teachers).map((t) => ({ value: t.name, label: t.name }));
const classOptions = () => [...new Set(getList(STORAGE_KEYS.classes).map((c) => c.name))].map((v) => ({ value: v, label: v }));
const studentById = (id) => getList(STORAGE_KEYS.students).find((s) => s.id === id);

const pct = (row) => `${Math.round((Number(row.marks) / Math.max(1, Number(row.max))) * 100)}%`;

const CONFIG = {
  // ---------------- Admin ----------------
  'manage-students': {
    title: 'Manage Students', collection: STORAGE_KEYS.students, idPrefix: 'S',
    columns: [
      { key: 'id', label: 'ID' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' }, { key: 'class', label: 'Class' }, { key: 'year', label: 'Year' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', required: true },
      { key: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
      { key: 'dob', label: 'Date of Birth', type: 'date' },
      { key: 'class', label: 'Class', type: 'select', options: classOptions, required: true },
      { key: 'year', label: 'Year', type: 'select', options: ['9th', '10th', '11th', '12th'] },
      { key: 'address', label: 'Address' },
      { key: 'parentEmail', label: 'Parent Email', type: 'email' },
      { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
    ],
    canAdd: true, canEdit: true, canDelete: true,
    afterAdd: (record) => {
      addItem(STORAGE_KEYS.users, {
        id: uid('U'), name: record.name, email: record.email,
        password: ROLE_PASSWORDS.student, role: 'student', studentId: record.id,
      });
    },
    afterDelete: (record) => {
      setList(STORAGE_KEYS.users, getList(STORAGE_KEYS.users).filter((u) => u.studentId !== record.id));
    },
  },
  'manage-teachers': {
    title: 'Manage Teachers', collection: STORAGE_KEYS.teachers, idPrefix: 'T',
    columns: [
      { key: 'id', label: 'ID' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' }, { key: 'subject', label: 'Subject' },
      { key: 'department', label: 'Department' }, { key: 'qualification', label: 'Qualification' },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'phone', label: 'Phone', required: true },
      { key: 'subject', label: 'Subject', required: true },
      { key: 'department', label: 'Department', type: 'select', options: ['Science', 'Commerce', 'Management', 'Arts', 'Other'] },
      { key: 'qualification', label: 'Qualification' },
    ],
    canAdd: true, canEdit: true, canDelete: true,
    afterAdd: (record) => {
      addItem(STORAGE_KEYS.users, {
        id: uid('U'), name: record.name, email: record.email,
        password: ROLE_PASSWORDS.teacher, role: 'teacher', teacherId: record.id,
      });
    },
  },
  'classes-subjects': {
    title: 'Classes & Subjects', collection: STORAGE_KEYS.classes, idPrefix: 'CL',
    columns: [
      { key: 'id', label: 'ID' }, { key: 'name', label: 'Class' }, { key: 'subject', label: 'Subject' },
      { key: 'teacher', label: 'Teacher' }, { key: 'room', label: 'Room' }, { key: 'schedule', label: 'Schedule' },
    ],
    fields: [
      { key: 'name', label: 'Class', type: 'select', options: classOptions, required: true },
      { key: 'subject', label: 'Subject', required: true },
      { key: 'teacher', label: 'Teacher', type: 'select', options: teacherOptions },
      { key: 'room', label: 'Room' },
      { key: 'schedule', label: 'Schedule' },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  attendance: {
    title: 'Attendance', collection: STORAGE_KEYS.attendance, idPrefix: 'A',
    columns: [
      { key: 'studentName', label: 'Student' }, { key: 'date', label: 'Date' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'studentId', label: 'Student', type: 'select', options: studentOptions, required: true },
      { key: 'date', label: 'Date', type: 'date', default: today, required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Present', 'Absent'], required: true },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  fees: {
    title: 'Fees', collection: STORAGE_KEYS.fees, idPrefix: 'F',
    columns: [
      { key: 'studentName', label: 'Student' }, { key: 'total', label: 'Total' },
      { key: 'paid', label: 'Paid' }, { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'studentId', label: 'Student', type: 'select', options: studentOptions, required: true },
      { key: 'total', label: 'Total', type: 'number', required: true },
      { key: 'paid', label: 'Paid', type: 'number', required: true },
    ],
    canAdd: true, canEdit: true, canDelete: true,
    transform: (r) => ({ ...r, status: Number(r.paid) >= Number(r.total) ? 'Paid' : 'Pending' }),
  },
  'exams-results': {
    title: 'Exams & Results', collection: STORAGE_KEYS.results, idPrefix: 'R',
    columns: [
      { key: 'studentName', label: 'Student' }, { key: 'exam', label: 'Exam' },
      { key: 'subject', label: 'Subject' }, { key: 'marks', label: 'Marks' },
      { key: 'max', label: 'Max' }, { key: 'pct', label: 'Percentage', compute: pct },
    ],
    fields: [
      { key: 'studentId', label: 'Student', type: 'select', options: studentOptions, required: true },
      { key: 'exam', label: 'Exam', required: true },
      { key: 'subject', label: 'Subject', required: true },
      { key: 'marks', label: 'Marks', type: 'number', required: true },
      { key: 'max', label: 'Max Marks', type: 'number', default: 100, required: true },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  'manage-notices': {
    title: 'Manage Notices', collection: STORAGE_KEYS.notices, idPrefix: 'N',
    columns: [
      { key: 'title', label: 'Title' }, { key: 'audience', label: 'Audience' },
      { key: 'date', label: 'Date' }, { key: 'message', label: 'Message' },
    ],
    fields: [
      { key: 'title', label: 'Title', required: true },
      { key: 'audience', label: 'Audience', type: 'select', options: ['All', 'Admin', 'Teacher', 'Students', 'Parents'] },
      { key: 'message', label: 'Message', required: true },
      { key: 'date', label: 'Date', type: 'date', default: today },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  'view-reports': {
    title: 'View Reports', collection: STORAGE_KEYS.reports,
    columns: [
      { key: 'title', label: 'Report' }, { key: 'type', label: 'Type' },
      { key: 'generatedAt', label: 'Generated At' }, { key: 'summary', label: 'Summary' },
    ],
  },
  'generate-reports': { title: 'Generate Reports', custom: 'generate', collection: STORAGE_KEYS.reports },

  // ---------------- Teacher ----------------
  'view-classes': {
    title: 'View Classes', collection: STORAGE_KEYS.classes,
    columns: [
      { key: 'name', label: 'Class' }, { key: 'subject', label: 'Subject' },
      { key: 'room', label: 'Room' }, { key: 'schedule', label: 'Schedule' },
    ],
    scope: (row, user) => row.teacher === user?.name,
  },
  'mark-attendance': {
    title: 'Mark Attendance', collection: STORAGE_KEYS.attendance, idPrefix: 'A',
    columns: [
      { key: 'studentName', label: 'Student' }, { key: 'date', label: 'Date' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'studentId', label: 'Student', type: 'select', options: studentOptions, required: true },
      { key: 'date', label: 'Date', type: 'date', default: today, required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Present', 'Absent'], required: true },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  'enter-marks': {
    title: 'Enter Marks', collection: STORAGE_KEYS.results, idPrefix: 'R',
    columns: [
      { key: 'studentName', label: 'Student' }, { key: 'exam', label: 'Exam' },
      { key: 'subject', label: 'Subject' }, { key: 'marks', label: 'Marks' },
      { key: 'max', label: 'Max' }, { key: 'pct', label: 'Percentage', compute: pct },
    ],
    fields: [
      { key: 'studentId', label: 'Student', type: 'select', options: studentOptions, required: true },
      { key: 'exam', label: 'Exam', required: true },
      { key: 'subject', label: 'Subject', required: true },
      { key: 'marks', label: 'Marks', type: 'number', required: true },
      { key: 'max', label: 'Max Marks', type: 'number', default: 100, required: true },
    ],
    canAdd: true, canEdit: true,
  },
  'upload-assignments': {
    title: 'Upload Assignments', collection: STORAGE_KEYS.assignments, idPrefix: 'AS',
    columns: [
      { key: 'title', label: 'Title' }, { key: 'className', label: 'Class' },
      { key: 'subject', label: 'Subject' }, { key: 'file', label: 'File' },
      { key: 'dueDate', label: 'Due Date' },
    ],
    fields: [
      { key: 'title', label: 'Title', required: true },
      { key: 'className', label: 'Class', type: 'select', options: classOptions, required: true },
      { key: 'subject', label: 'Subject', required: true },
      { key: 'file', label: 'File', type: 'file', required: true },
      { key: 'dueDate', label: 'Due Date', type: 'date' },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  'publish-notices': {
    title: 'Publish Notices', collection: STORAGE_KEYS.notices, idPrefix: 'N',
    columns: [
      { key: 'title', label: 'Title' }, { key: 'audience', label: 'Audience' },
      { key: 'date', label: 'Date' }, { key: 'message', label: 'Message' },
    ],
    fields: [
      { key: 'title', label: 'Title', required: true },
      { key: 'audience', label: 'Audience', type: 'select', options: ['All', 'Students', 'Parents'] },
      { key: 'message', label: 'Message', required: true },
      { key: 'date', label: 'Date', type: 'date', default: today },
    ],
    canAdd: true, canEdit: true, canDelete: true,
  },
  'save-data': { title: 'Save Data', custom: 'save' },

  // ---------------- Student ----------------
  'view-profile': { title: 'View Profile', custom: 'profile' },
  'check-attendance': {
    title: 'Check Attendance', collection: STORAGE_KEYS.attendance,
    columns: [{ key: 'date', label: 'Date' }, { key: 'status', label: 'Status', badge: true }],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'view-timetable': {
    title: 'View Timetable', collection: STORAGE_KEYS.timetable,
    columns: [
      { key: 'day', label: 'Day' }, { key: 'time', label: 'Time' },
      { key: 'subject', label: 'Subject' }, { key: 'teacher', label: 'Teacher' },
    ],
    scope: (row, user) => row.className === studentById(user?.studentId)?.class,
  },
  'check-marks-results': {
    title: 'Check Marks & Results', collection: STORAGE_KEYS.results,
    columns: [
      { key: 'exam', label: 'Exam' }, { key: 'subject', label: 'Subject' },
      { key: 'marks', label: 'Marks' }, { key: 'max', label: 'Max' },
      { key: 'pct', label: 'Percentage', compute: pct },
    ],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'view-fee-details': {
    title: 'View Fee Details', collection: STORAGE_KEYS.fees,
    columns: [
      { key: 'total', label: 'Total' }, { key: 'paid', label: 'Paid' },
      { key: 'status', label: 'Status', badge: true },
    ],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'access-assignments': {
    title: 'Access Assignments', collection: STORAGE_KEYS.assignments,
    columns: [
      { key: 'title', label: 'Title' }, { key: 'subject', label: 'Subject' },
      { key: 'file', label: 'File' }, { key: 'dueDate', label: 'Due Date' },
    ],
    scope: (row, user) => row.className === studentById(user?.studentId)?.class,
  },
  'view-details': { title: 'View Details', custom: 'details' },

  // ---------------- Parent ----------------
  'view-child-profile': { title: 'View Child Profile', custom: 'profile' },
  'monitor-attendance': {
    title: 'Monitor Attendance', collection: STORAGE_KEYS.attendance,
    columns: [{ key: 'date', label: 'Date' }, { key: 'status', label: 'Status', badge: true }],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'check-results': {
    title: 'Check Results', collection: STORAGE_KEYS.results,
    columns: [
      { key: 'exam', label: 'Exam' }, { key: 'subject', label: 'Subject' },
      { key: 'marks', label: 'Marks' }, { key: 'max', label: 'Max' },
      { key: 'pct', label: 'Percentage', compute: pct },
    ],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'view-fee-status': {
    title: 'View Fee Status', collection: STORAGE_KEYS.fees,
    columns: [
      { key: 'total', label: 'Total' }, { key: 'paid', label: 'Paid' },
      { key: 'status', label: 'Status', badge: true },
    ],
    scope: (row, user) => row.studentId === user?.studentId,
  },
  'read-notices': {
    title: 'Read Notices', collection: STORAGE_KEYS.notices,
    columns: [
      { key: 'title', label: 'Title' }, { key: 'date', label: 'Date' }, { key: 'message', label: 'Message' },
    ],
    scope: (row) => row.audience === 'All' || row.audience === 'Parents',
  },
  'get-information': { title: 'Get Information', custom: 'information' },
};

export default function ModulePage() {
  const { module: moduleKey } = useParams();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [reportType, setReportType] = useState('Students');

  const cfg = CONFIG[moduleKey];
  const allowed = (ROLE_NAV[user?.role] || []).some((item) => item.key === moduleKey);
  if (!cfg || !allowed) return <Navigate to={`/${user?.role}`} replace />;
  if (cfg.custom) return <CustomView type={cfg.custom} title={cfg.title} user={user} reportType={reportType} setReportType={setReportType} savedMsg={savedMsg} setSavedMsg={setSavedMsg} />;

  const rows = getList(cfg.collection)
    .filter((r) => !cfg.scope || cfg.scope(r, user))
    .filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(query.toLowerCase())));

  const openAdd = () => {
    const initial = {};
    (cfg.fields || []).forEach((f) => {
      if (f.default) initial[f.key] = typeof f.default === 'function' ? f.default() : f.default;
      else if (f.type === 'select') {
        const opts = typeof f.options === 'function' ? f.options() : f.options;
        initial[f.key] = opts[0]?.value ?? opts[0] ?? '';
      } else initial[f.key] = '';
    });
    setEditing(null);
    setForm(initial);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row.id);
    setForm({ ...row });
    setModalOpen(true);
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    let payload = { ...form };
    if (payload.studentId) payload.studentName = studentById(payload.studentId)?.name || '';
    if (cfg.transform) payload = cfg.transform(payload);
    if (editing) {
      updateItem(cfg.collection, editing, payload);
    } else {
      const record = { id: cfg.idPrefix ? uid(cfg.idPrefix) : uid('R'), ...payload };
      addItem(cfg.collection, record);
      if (cfg.afterAdd) cfg.afterAdd(record);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    const record = getList(cfg.collection).find((r) => r.id === confirmDelete.id);
    deleteItem(cfg.collection, confirmDelete.id);
    if (cfg.afterDelete && record) cfg.afterDelete(record);
    setConfirmDelete(null);
  };

  const resolveOptions = (f) => (typeof f.options === 'function' ? f.options() : f.options) || [];
  const optValue = (o) => (typeof o === 'object' ? o.value : o);
  const optLabel = (o) => (typeof o === 'object' ? o.label : o);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{cfg.title}</h1>
        </div>
        {cfg.canAdd && <button className="btn-primary" onClick={openAdd}><Plus size={18} /> {cfg.title}</button>}
      </div>

      <div className="card">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && <button className="clear-search" onClick={() => setQuery('')}><X size={15} /></button>}
          </div>
          <span className="count-pill">{rows.length}</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {cfg.columns.map((c) => <th key={c.key}>{c.label}</th>)}
                {(cfg.canEdit || cfg.canDelete) && <th className="right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {cfg.columns.map((c) => (
                    <td key={c.key}>
                      {c.badge ? (
                        <span className={`badge ${['Present', 'Paid', 'Active'].includes(r[c.key]) ? 'badge-green' : ['Absent', 'Pending', 'Inactive'].includes(r[c.key]) ? 'badge-red' : 'badge-blue'}`}>{r[c.key] ?? '—'}</span>
                      ) : c.compute ? c.compute(r) : (r[c.key] ?? '—')}
                    </td>
                  ))}
                  {(cfg.canEdit || cfg.canDelete) && (
                    <td className="right">
                      <div className="action-group">
                        {cfg.canEdit && <button className="icon-btn" title="Edit" onClick={() => openEdit(r)}><Pencil size={16} /></button>}
                        {cfg.canDelete && <button className="icon-btn danger" title="Delete" onClick={() => setConfirmDelete(r)}><Trash2 size={16} /></button>}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <EmptyState icon={FileText} title={cfg.title} message="No records found." />}
        </div>
      </div>

      {modalOpen && (
        <Modal title={editing ? `Edit ${cfg.title}` : cfg.title} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            {cfg.fields.map((f) => (
              <label key={f.key} className={`field ${f.type === 'file' || f.key === 'message' ? 'full' : ''}`}>
                <span>{f.label}</span>
                {f.type === 'select' ? (
                  <select value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                    {resolveOptions(f).map((o) => <option key={optValue(o)} value={optValue(o)}>{optLabel(o)}</option>)}
                  </select>
                ) : f.type === 'file' ? (
                  <input type="file" onChange={(e) => setForm({ ...form, [f.key]: e.target.files?.[0]?.name || '' })} />
                ) : (
                  <input
                    type={f.type || 'text'}
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <div className="form-actions full">
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title={cfg.title} onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">Delete this record?</p>
          <div className="form-actions">
            <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function CustomView({ type, title, user, reportType, setReportType, savedMsg, setSavedMsg }) {
  const student = getList(STORAGE_KEYS.students).find((s) => s.id === user?.studentId);
  const classes = getList(STORAGE_KEYS.classes);
  const notices = getList(STORAGE_KEYS.notices);
  const reports = getList(STORAGE_KEYS.reports);
  const [generated, setGenerated] = useState(null);

  const generateReport = () => {
    const counts = {
      Students: getList(STORAGE_KEYS.students).length,
      Attendance: getList(STORAGE_KEYS.attendance).length,
      Fees: getList(STORAGE_KEYS.fees).length,
      Results: getList(STORAGE_KEYS.results).length,
    };
    const report = {
      id: uid('RP'), title: `${reportType} Report`, type: reportType,
      generatedAt: today(), summary: `${counts[reportType]} records`,
    };
    addItem(STORAGE_KEYS.reports, report);
    setGenerated(report);
  };

  const handleSaveData = () => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (key !== STORAGE_KEYS.session) setList(key, getList(key));
    });
    setSavedMsg('Data saved successfully.');
  };

  if (type === 'profile') {
    const fields = student
      ? [['ID', student.id], ['Name', student.name], ['Email', student.email], ['Phone', student.phone],
         ['Gender', student.gender], ['Date of Birth', student.dob], ['Class', student.class],
         ['Year', student.year], ['Address', student.address], ['Status', student.status]]
      : [];
    return (
      <div className="page">
        <div className="page-header"><div><h1>{title}</h1></div></div>
        <div className="card">
          <div className="detail-rows">
            {fields.map(([k, v]) => <div key={k}><span>{k}</span><strong>{v || '—'}</strong></div>)}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'details') {
    const list = classes.filter((c) => c.name === student?.class);
    return (
      <div className="page">
        <div className="page-header"><div><h1>{title}</h1></div></div>
        <div className="card"><div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Schedule</th></tr></thead>
            <tbody>{list.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.subject}</td><td>{c.teacher}</td><td>{c.room}</td><td>{c.schedule}</td></tr>)}</tbody>
          </table>
          {!list.length && <EmptyState icon={FileText} title={title} message="No records found." />}
        </div></div>
      </div>
    );
  }

  if (type === 'information') {
    const list = classes.filter((c) => c.name === student?.class);
    const timetable = getList(STORAGE_KEYS.timetable);
    return (
      <div className="page">
        <div className="page-header"><div><h1>{title}</h1></div></div>
        <div className="card">
          <h3 className="section-title">Classes & Subjects</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Schedule</th></tr></thead>
              <tbody>{list.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.subject}</td><td>{c.teacher}</td><td>{c.room}</td><td>{c.schedule}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h3 className="section-title">View Timetable</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Day</th><th>Time</th><th>Subject</th><th>Teacher</th></tr></thead>
              <tbody>{timetable.map((t) => <tr key={t.id}><td>{t.day}</td><td>{t.time}</td><td>{t.subject}</td><td>{t.teacher}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h3 className="section-title">Read Notices</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Title</th><th>Date</th><th>Message</th></tr></thead>
              <tbody>{notices.filter((n) => n.audience === 'All' || n.audience === 'Parents').map((n) => <tr key={n.id}><td>{n.title}</td><td>{n.date}</td><td>{n.message}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'generate') {
    return (
      <div className="page">
        <div className="page-header"><div><h1>{title}</h1></div></div>
        <div className="card">
          <div className="table-toolbar">
            <label className="field inline-field">
              <span>Report</span>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option>Students</option><option>Attendance</option><option>Fees</option><option>Results</option>
              </select>
            </label>
            <button className="btn-primary" onClick={generateReport}><FileText size={17} /> Generate Reports</button>
          </div>
          {generated && <div className="success-banner">{generated.title}: {generated.summary}</div>}
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Report</th><th>Type</th><th>Generated At</th><th>Summary</th></tr></thead>
              <tbody>{reports.map((r) => <tr key={r.id}><td>{r.title}</td><td>{r.type}</td><td>{r.generatedAt}</td><td>{r.summary}</td></tr>)}</tbody>
            </table>
            {!reports.length && <EmptyState icon={FileText} title={title} message="No records found." />}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'save') {
    const counts = [
      ['Students', getList(STORAGE_KEYS.students).length],
      ['Teachers', getList(STORAGE_KEYS.teachers).length],
      ['Classes & Subjects', getList(STORAGE_KEYS.classes).length],
      ['Attendance', getList(STORAGE_KEYS.attendance).length],
      ['Fees', getList(STORAGE_KEYS.fees).length],
      ['Exams & Results', getList(STORAGE_KEYS.results).length],
      ['Notices', getList(STORAGE_KEYS.notices).length],
      ['Assignments', getList(STORAGE_KEYS.assignments).length],
    ];
    return (
      <div className="page">
        <div className="page-header"><div><h1>{title}</h1></div><button className="btn-primary" onClick={handleSaveData}><Save size={17} /> Save Data</button></div>
        {savedMsg && <div className="success-banner">{savedMsg}</div>}
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Database</th><th>Records</th></tr></thead>
              <tbody>{counts.map(([name, count]) => <tr key={name}><td>{name}</td><td>{count}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
