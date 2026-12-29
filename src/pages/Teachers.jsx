import { useState } from 'react';
import { Plus, Pencil, Trash2, GraduationCap } from 'lucide-react';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { STORAGE_KEYS, getList, addItem, updateItem, deleteItem, uid } from '../utils/storage';

const emptyForm = { name: '', email: '', phone: '', subject: '', department: 'Science', qualification: '', experience: '', status: 'Active' };

export default function Teachers() {
  const [teachers, setTeachers] = useState(() => getList(STORAGE_KEYS.teachers));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t.id); setForm({ ...t }); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
    else if (teachers.some((t) => t.email.toLowerCase() === form.email.toLowerCase() && t.id !== editing)) e.email = 'Email already in use.';
    if (!form.phone.trim()) e.phone = 'Phone is required.';
    else if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a 10-digit phone number.';
    if (!form.subject.trim()) e.subject = 'Subject is required.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    if (editing) setTeachers(updateItem(STORAGE_KEYS.teachers, editing, form));
    else setTeachers(addItem(STORAGE_KEYS.teachers, { ...form, id: uid('T') }));
    setModalOpen(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Teacher Management</h1><p>Manage faculty members and their subjects.</p></div>
        <button className="btn-primary" onClick={openAdd}><Plus size={18} /> Add Teacher</button>
      </div>

      <div className="card">
        <div className="card-header"><div><h3>All Teachers</h3><p>{teachers.length} faculty member{teachers.length !== 1 ? 's' : ''}</p></div></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Teacher</th><th>Contact</th><th>Subject</th><th>Department</th><th>Qualification</th><th>Experience</th><th className="right">Actions</th></tr></thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id}>
                  <td><span className="id-tag">{t.id}</span></td>
                  <td><div className="cell-user"><span className="avatar avatar-xs">{t.name.charAt(0).toUpperCase()}</span><strong>{t.name}</strong></div></td>
                  <td><div className="cell-stack"><span>{t.email}</span><small>{t.phone}</small></div></td>
                  <td><span className="badge badge-blue">{t.subject}</span></td>
                  <td>{t.department}</td>
                  <td>{t.qualification || '—'}</td>
                  <td>{t.experience || '—'}</td>
                  <td className="right"><div className="action-group">
                    <button className="icon-btn" title="Edit" onClick={() => openEdit(t)}><Pencil size={16} /></button>
                    <button className="icon-btn danger" title="Delete" onClick={() => setConfirmDelete(t)}><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!teachers.length && <EmptyState icon={GraduationCap} title="No teachers yet" message="Add your first faculty member to get started." />}
        </div>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Teacher' : 'Add New Teacher'} onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <label className="field"><span>Full Name *</span>
              <input className={errors.name ? 'invalid' : ''} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dr. Meena Iyer" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label className="field"><span>Email *</span>
              <input className={errors.email ? 'invalid' : ''} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@school.com" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </label>
            <label className="field"><span>Phone *</span>
              <input className={errors.phone ? 'invalid' : ''} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </label>
            <label className="field"><span>Subject *</span>
              <input className={errors.subject ? 'invalid' : ''} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Mathematics" />
              {errors.subject && <span className="field-error">{errors.subject}</span>}
            </label>
            <label className="field"><span>Department</span>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option>Science</option><option>Commerce</option><option>Management</option><option>Arts</option><option>Other</option>
              </select>
            </label>
            <label className="field"><span>Qualification</span>
              <input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="e.g. M.Sc, Ph.D" />
            </label>
            <label className="field"><span>Experience</span>
              <input value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 5 years" />
            </label>
            <label className="field"><span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Inactive</option></select>
            </label>
            <div className="form-actions full">
              <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary">{editing ? 'Save Changes' : 'Add Teacher'}</button>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Delete Teacher" onClose={() => setConfirmDelete(null)}>
          <p className="confirm-text">Delete <strong>{confirmDelete.name}</strong>? This cannot be undone.</p>
          <div className="form-actions">
            <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="btn-danger" onClick={() => { setTeachers(deleteItem(STORAGE_KEYS.teachers, confirmDelete.id)); setConfirmDelete(null); }}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
