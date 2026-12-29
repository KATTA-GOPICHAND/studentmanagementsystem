export const STORAGE_KEYS = {
  students: 'sms_students',
  teachers: 'sms_teachers',
  courses: 'sms_courses',
  attendance: 'sms_attendance',
  users: 'sms_users',
  session: 'sms_session',
};

const seedStudents = [
  { id: 'S001', name: 'Aarav Sharma', email: 'aarav@student.com', phone: '9876543210', gender: 'Male', dob: '2004-05-12', course: 'B.Sc Computer Science', year: '2nd Year', address: 'Hyderabad, Telangana', status: 'Active' },
  { id: 'S002', name: 'Priya Reddy', email: 'priya@student.com', phone: '9876543211', gender: 'Female', dob: '2003-11-02', course: 'B.Com', year: '3rd Year', address: 'Vijayawada, AP', status: 'Active' },
  { id: 'S003', name: 'Rahul Verma', email: 'rahul@student.com', phone: '9876543212', gender: 'Male', dob: '2005-01-20', course: 'BBA', year: '1st Year', address: 'Bengaluru, Karnataka', status: 'Active' },
  { id: 'S004', name: 'Sneha Patel', email: 'sneha@student.com', phone: '9876543213', gender: 'Female', dob: '2004-08-15', course: 'B.Sc Computer Science', year: '2nd Year', address: 'Pune, Maharashtra', status: 'Active' },
];

const seedTeachers = [
  { id: 'T001', name: 'Dr. Meena Iyer', email: 'meena@school.com', phone: '9123456701', subject: 'Computer Science', department: 'Science', qualification: 'Ph.D', experience: '10 years', status: 'Active' },
  { id: 'T002', name: 'Mr. Rajesh Kumar', email: 'rajesh@school.com', phone: '9123456702', subject: 'Mathematics', department: 'Science', qualification: 'M.Sc', experience: '7 years', status: 'Active' },
  { id: 'T003', name: 'Ms. Anitha Rao', email: 'anitha@school.com', phone: '9123456703', subject: 'Commerce', department: 'Commerce', qualification: 'M.Com', experience: '5 years', status: 'Active' },
];

const seedCourses = [
  { id: 'C001', name: 'B.Sc Computer Science', code: 'CS101', department: 'Science', duration: '3 Years', seats: 60, teacher: 'Dr. Meena Iyer', description: 'Programming, data structures, and computer systems.' },
  { id: 'C002', name: 'B.Com', code: 'COM201', department: 'Commerce', duration: '3 Years', seats: 80, teacher: 'Ms. Anitha Rao', description: 'Accounting, finance, and business studies.' },
  { id: 'C003', name: 'BBA', code: 'BBA301', department: 'Management', duration: '3 Years', seats: 50, teacher: 'Mr. Rajesh Kumar', description: 'Business administration and management fundamentals.' },
];

const dateOffset = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

const seedAttendance = [0, 1, 2, 3, 4].flatMap((daysAgo, dayIndex) =>
  seedStudents.map((s, studentIndex) => ({
    id: `A${dayIndex + 1}${studentIndex + 1}`,
    studentId: s.id,
    studentName: s.name,
    course: s.course,
    date: dateOffset(daysAgo),
    status: (dayIndex + studentIndex) % 5 === 0 ? 'Absent' : 'Present',
  }))
);

export const LOGIN_CREDENTIALS = {
  email: 'kattagopichand8@gmail.com',
  password: 'g1o2p3i4@',
};

const seedUsers = [
  { id: 'U_ADMIN', name: 'System Admin', email: LOGIN_CREDENTIALS.email, password: LOGIN_CREDENTIALS.password, role: 'admin' },
  { id: 'U_STUDENT', name: seedStudents[0].name, email: LOGIN_CREDENTIALS.email, password: LOGIN_CREDENTIALS.password, role: 'student', studentId: seedStudents[0].id },
];

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function seedIfEmpty() {
  if (!localStorage.getItem(STORAGE_KEYS.students)) save(STORAGE_KEYS.students, seedStudents);
  if (!localStorage.getItem(STORAGE_KEYS.teachers)) save(STORAGE_KEYS.teachers, seedTeachers);
  if (!localStorage.getItem(STORAGE_KEYS.courses)) save(STORAGE_KEYS.courses, seedCourses);
  if (!localStorage.getItem(STORAGE_KEYS.attendance)) save(STORAGE_KEYS.attendance, seedAttendance);
  if (!localStorage.getItem(STORAGE_KEYS.users)) save(STORAGE_KEYS.users, seedUsers);
  ensureLoginAccounts();
}

export function ensureLoginAccounts() {
  const students = getList(STORAGE_KEYS.students);
  const primaryStudent = students[0] || seedStudents[0];
  const accounts = [
    { id: 'U_ADMIN', name: 'System Admin', email: LOGIN_CREDENTIALS.email, password: LOGIN_CREDENTIALS.password, role: 'admin' },
    { id: 'U_STUDENT', name: primaryStudent.name, email: LOGIN_CREDENTIALS.email, password: LOGIN_CREDENTIALS.password, role: 'student', studentId: primaryStudent.id },
  ];
  const users = getList(STORAGE_KEYS.users);
  let changed = false;

  accounts.forEach((account) => {
    const idx = users.findIndex((u) => u.role === account.role && u.email.toLowerCase() === account.email.toLowerCase());
    if (idx === -1) {
      users.push(account);
      changed = true;
    } else if (
      users[idx].password !== account.password ||
      users[idx].studentId !== account.studentId ||
      users[idx].name !== account.name
    ) {
      users[idx] = { ...users[idx], ...account };
      changed = true;
    }
  });

  if (changed) save(STORAGE_KEYS.users, users);
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
}

export function getList(key) {
  return load(key, []);
}

export function setList(key, list) {
  save(key, list);
  return list;
}

export function addItem(key, item) {
  const list = getList(key);
  const next = [...list, item];
  save(key, next);
  return next;
}

export function updateItem(key, id, updates) {
  const list = getList(key);
  const next = list.map((it) => (it.id === id ? { ...it, ...updates } : it));
  save(key, next);
  return next;
}

export function deleteItem(key, id) {
  const list = getList(key);
  const next = list.filter((it) => it.id !== id);
  save(key, next);
  return next;
}

export function getSession() {
  return load(STORAGE_KEYS.session, null);
}

export function setSession(session) {
  save(STORAGE_KEYS.session, session);
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}
