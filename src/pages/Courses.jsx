import { useState } from 'react';
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { STORAGE_KEYS, getList, setList, addItem, updateItem, deleteItem, uid } from '../utils/storage';

const emptyForm = { name: '', code: '', department: 'Science', duration: '3 Years', seats: '', teacher: '', description: '' };

export default function Courses() {
  const [courses, setCourses] = useState(() => getList(STORAGE_KEYS.courses));
  const [students, setStudents] = useState(() => getList(STORAGE_KEYS.students));
  const [teachers] = useState(() => getList(STORAGE_KEYS.teachers));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c.id); setForm({ ...c }); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Course name is required.';
    if (!form.code.trim()) e.code = 'Course code is required.';
    else if (courses.some((c) => c.code.toLowerCase() === form.code.trim().toLowerCase() && c.id !== editing)) e.code = 'Course code already exists.';
    if (!form.seats || Number(form.seats) <= 0) e.seats = 'Enter a valid number of seats.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const payload = { ...form, seats: Number(form.seats) };
    if (editing) {
      const oldName = courses.find((c) => c.id === editing)?.name;
      setCourses(updateItem(STORAGE_KEYS.courses, editing, payload));
      if (oldName && oldName !== payload.name) {
        const nextStudents = students.map((s) => (s.course === oldName ? { ...s, course: payload.name } : s));
        setStudents(setList(STORAGE_KEYS.students, nextStudents));
      }
    } else {
      setCourses(addItem(STORAGE_KEYS.courses, { ...payload, id: uid('C') }));
    }
    setModalOpen(false);
  };

  const handleDelete = (c) => {
    setCourses(deleteItem(STORAGE_KEYS.courses, c.id));
    setConfirmDelete(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Course Management</h1><p>Create and manage academic programs.</p></div>
        <button className="btn-primary" onClick={openAdd}><Plus size={18} /> Add Course</button>
      </div>

      <div className="card">
        <div className="card-header"><div><h3>All Courses</h3><p>{courses.length} course{courses.length !== 1 ? 's' : ''} available</p></div></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Code</th><th>Course</th><th>Department</th><th>Duration</th><th>Teacher Incharge</th><th>Seats</th><th>Enrolled</th><th className="right">Actions</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td><span className="id-tag">{c.code}</span></td>
                  <td><div className="cell-stack"><strong>{c.name}</strong><small>{c.description || '—'}</small></div></td>
                  <td><span className="badge badge-blue">{c.department}</span></td>
                  <td>{c.duration}</td>
                  <td>{c.teacher || 'Unassigned'}</td>
                  <td>{c.seats}</td>
                  <td>{students.filter((s) => s.course === c.name).length}</td>
                  <td className="right"><div className="action-group">
                    <button className="icon-btn" title="Edit" onClick={() => openEdit(c)}><Pencil size={16} /></button>
                    <button className="icon-btn danger" title="Delete" onClick={() => setConfirmDelete(c)}><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!courses.length && <EmptyState icon={BookOpen} title="No courses yet" message="Add a course to get started." />}
        </div>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Course' : 'Add New Course'} onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <label className="field"><span>Course Name *</span>
              <input className={errors.name ? 'invalid' : ''} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. B.Sc Computer Science" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label className="field"><span>Course Code *</span>
              <input className={errors.code ? 'invalid' : ''} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CS101" />
              {errors.code && <span className="field-error">{errors.code}</span>}
            </label>
            <label className="field"><span>Department</span>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option>Science</option><option>Commerce</option><option>Management</option><option>Arts</option><option>Other</option>
              </select>
            </label>
            <label className="field"><span>Duration</span>
              <select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>
                <option>1 Year</option><option>2 Years</option><option>3 Years</option><option>4 Years</option>
              </select>
            </label>
            <label className="field"><span>Seats *</span>
              <input className={errors.seats ? 'invalid' : ''} type="number" min="1" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} placeholder="e.g. 60" />
              {errors.seats && <span className="field-error">{errors.seats}</span>}
            </label>
            <label className="field"><span>Teacher Incharge</span>
              <select value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
                <option value="">Unassigned</option>
                {teachers.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </label>
            <label className="field full"><span>Description</span>
              <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Course description" />
            </label>
            <div className="form-actions full">
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary">{editing ? 'Save Changes' : 'Add Course'}</button>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Delete Course" onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">Delete <strong>{confirmDelete.name}</strong>? Existing student course labels will remain unchanged.</p>
          <div className="form-actions">
            <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn-danger" onClick={() => handleDelete(confirmDelete)}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
