import { useState } from 'react';
import { Plus, Search, Pencil, Trash2, Users, X } from 'lucide-react';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { STORAGE_KEYS, getList, setList, addItem, updateItem, deleteItem, uid, STUDENT_PASSWORD } from '../utils/storage';

const emptyForm = { name: '', email: '', phone: '', gender: 'Male', dob: '', course: '', year: '1st Year', address: '', status: 'Active' };

export default function Students() {
  const [students, setStudents] = useState(() => getList(STORAGE_KEYS.students));
  const [courses] = useState(() => getList(STORAGE_KEYS.courses));
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, course: getList(STORAGE_KEYS.courses)[0]?.name || '' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s.id);
    setForm({ ...s });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
    else if (students.some((s) => s.email.toLowerCase() === form.email.toLowerCase() && s.id !== editing)) e.email = 'Email already in use.';
    if (!form.phone.trim()) e.phone = 'Phone is required.';
    else if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a 10-digit phone number.';
    if (!form.course) e.course = 'Select a course.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const users = getList(STORAGE_KEYS.users);
    if (editing) {
      setStudents(updateItem(STORAGE_KEYS.students, editing, form));
      setList(STORAGE_KEYS.users, users.map((u) =>
        u.studentId === editing ? { ...u, name: form.name, email: form.email } : u
      ));
    } else {
      const id = uid('S');
      setStudents(addItem(STORAGE_KEYS.students, { ...form, id }));
      setList(STORAGE_KEYS.users, [...users, {
        id: uid('U'), name: form.name, email: form.email,
        password: STUDENT_PASSWORD, role: 'student', studentId: id,
      }]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setStudents(deleteItem(STORAGE_KEYS.students, id));
    setList(STORAGE_KEYS.users, getList(STORAGE_KEYS.users).filter((u) => u.studentId !== id));
    setConfirmDelete(null);
  };

  const filtered = students.filter((s) =>
    [s.name, s.email, s.id, s.course, s.phone, s.year].some((v) => (v || '').toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Student Management</h1>
          <p>Add, view, edit, and search student records.</p>
        </div>
        <button className="btn-primary" onClick={openAdd}><Plus size={18} /> Add Student</button>
      </div>

      <div className="card">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search by name, email, ID, course..." value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && <button className="clear-search" onClick={() => setQuery('')}><X size={15} /></button>}
          </div>
          <span className="count-pill">{filtered.length} student{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Student</th><th>Contact</th><th>Course</th><th>Year</th><th>Status</th><th className="right">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td><span className="id-tag">{s.id}</span></td>
                  <td>
                    <div className="cell-user"><span className="avatar avatar-xs">{s.name.charAt(0).toUpperCase()}</span><div><strong>{s.name}</strong><small>{s.gender} · {s.dob || '—'}</small></div></div>
                  </td>
                  <td><div className="cell-stack"><span>{s.email}</span><small>{s.phone}</small></div></td>
                  <td>{s.course}</td>
                  <td>{s.year}</td>
                  <td><span className={`badge ${s.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{s.status}</span></td>
                  <td className="right">
                    <div className="action-group">
                      <button className="icon-btn" title="Edit" onClick={() => openEdit(s)}><Pencil size={16} /></button>
                      <button className="icon-btn danger" title="Delete" onClick={() => setConfirmDelete(s)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <EmptyState icon={Users} title="No students found" message="Try a different search or add a new student." />}
        </div>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Student' : 'Add New Student'} onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <label className="field"><span>Full Name *</span>
              <input className={errors.name ? 'invalid' : ''} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aarav Sharma" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label className="field"><span>Email *</span>
              <input className={errors.email ? 'invalid' : ''} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@student.com" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </label>
            <label className="field"><span>Phone *</span>
              <input className={errors.phone ? 'invalid' : ''} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </label>
            <label className="field"><span>Gender</span>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </label>
            <label className="field"><span>Date of Birth</span>
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </label>
            <label className="field"><span>Course *</span>
              <select className={errors.course ? 'invalid' : ''} value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                <option value="">Select course</option>
                {courses.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              {errors.course && <span className="field-error">{errors.course}</span>}
            </label>
            <label className="field"><span>Year</span>
              <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
              </select>
            </label>
            <label className="field"><span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Active</option><option>Inactive</option>
              </select>
            </label>
            <label className="field full"><span>Address</span>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="City, State" />
            </label>
            <div className="form-actions full">
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary">{editing ? 'Save Changes' : 'Add Student'}</button>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Delete Student" onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">Are you sure you want to delete <strong>{confirmDelete.name}</strong>? This action cannot be undone.</p>
          <div className="form-actions">
            <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn-danger" onClick={() => handleDelete(confirmDelete.id)}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
