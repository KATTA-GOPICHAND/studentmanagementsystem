export const STORAGE_KEYS = {
  students: 'sms_students',
  teachers: 'sms_teachers',
  classes: 'sms_classes',
  attendance: 'sms_attendance',
  fees: 'sms_fees',
  results: 'sms_results',
  notices: 'sms_notices',
  assignments: 'sms_assignments',
  timetable: 'sms_timetable',
  reports: 'sms_reports',
  users: 'sms_users',
  session: 'sms_session',
};

export const ADMIN_NAME = 'Katta Gopichand';
export const ADMIN_LOGIN_NAME = 'kattagopichand';
export const LOGIN_CREDENTIALS = { email: 'kattagopichand8@gmail.com', password: 'g1o2p3i4@' };
export const ROLE_PASSWORDS = { teacher: 'teacher123', student: 'student123', parent: 'parent123' };

const seedStudents = [
  { id: 'S001', name: 'Aarav Sharma', email: 'aarav@student.com', phone: '9876543210', gender: 'Male', dob: '2004-05-12', class: '10-A', year: '10th', address: 'Hyderabad, Telangana', status: 'Active', parentEmail: 'parent.aarav@parent.com' },
  { id: 'S002', name: 'Priya Reddy', email: 'priya@student.com', phone: '9876543211', gender: 'Female', dob: '2003-11-02', class: '10-A', year: '10th', address: 'Vijayawada, AP', status: 'Active', parentEmail: 'parent.priya@parent.com' },
  { id: 'S003', name: 'Rahul Verma', email: 'rahul@student.com', phone: '9876543212', gender: 'Male', dob: '2005-01-20', class: '10-B', year: '10th', address: 'Bengaluru, Karnataka', status: 'Active', parentEmail: 'parent.rahul@parent.com' },
  { id: 'S004', name: 'Sneha Patel', email: 'sneha@student.com', phone: '9876543213', gender: 'Female', dob: '2004-08-15', class: '10-B', year: '10th', address: 'Pune, Maharashtra', status: 'Active', parentEmail: 'parent.sneha@parent.com' },
];

const seedTeachers = [
  { id: 'T001', name: 'Dr. Meena Iyer', email: 'meena@school.com', phone: '9123456701', subject: 'Computer Science', department: 'Science', qualification: 'Ph.D', status: 'Active' },
  { id: 'T002', name: 'Mr. Rajesh Kumar', email: 'rajesh@school.com', phone: '9123456702', subject: 'Mathematics', department: 'Science', qualification: 'M.Sc', status: 'Active' },
  { id: 'T003', name: 'Ms. Anitha Rao', email: 'anitha@school.com', phone: '9123456703', subject: 'Commerce', department: 'Commerce', qualification: 'M.Com', status: 'Active' },
];

const seedClasses = [
  { id: 'CL001', name: '10-A', subject: 'Mathematics', teacher: 'Mr. Rajesh Kumar', room: 'Room 101', schedule: 'Mon–Fri 09:00 AM' },
  { id: 'CL002', name: '10-A', subject: 'Computer Science', teacher: 'Dr. Meena Iyer', room: 'Lab 1', schedule: 'Mon–Fri 11:00 AM' },
  { id: 'CL003', name: '10-B', subject: 'Commerce', teacher: 'Ms. Anitha Rao', room: 'Room 102', schedule: 'Mon–Fri 02:00 PM' },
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
    date: dateOffset(daysAgo),
    status: (dayIndex + studentIndex) % 5 === 0 ? 'Absent' : 'Present',
  }))
);

const seedFees = seedStudents.map((s, i) => ({
  id: `F00${i + 1}`,
  studentId: s.id,
  studentName: s.name,
  total: 15000,
  paid: i === 1 ? 10000 : 15000,
  status: i === 1 ? 'Pending' : 'Paid',
}));

const seedResults = seedStudents.flatMap((s, si) => [
  { id: `R${si}1`, studentId: s.id, studentName: s.name, exam: 'Mid Term', subject: 'Mathematics', marks: 78 + si * 3, max: 100 },
  { id: `R${si}2`, studentId: s.id, studentName: s.name, exam: 'Mid Term', subject: 'Science', marks: 84 + si * 2, max: 100 },
  { id: `R${si}3`, studentId: s.id, studentName: s.name, exam: 'Mid Term', subject: 'English', marks: 72 + si * 4, max: 100 },
]);

const seedNotices = [
  { id: 'N001', title: 'Mid Term Examination', message: 'Mid term examinations begin next Monday.', audience: 'All', date: dateOffset(1) },
  { id: 'N002', title: 'Attendance Reminder', message: 'Students must maintain at least 75% attendance.', audience: 'Students', date: dateOffset(2) },
  { id: 'N003', title: 'Fee Payment Notice', message: 'Pending fees should be cleared before the end of the month.', audience: 'Parents', date: dateOffset(3) },
];

const seedAssignments = [
  { id: 'AS001', title: 'Algebra Worksheet', className: '10-A', subject: 'Mathematics', file: 'algebra-worksheet.pdf', dueDate: dateOffset(-5) },
  { id: 'AS002', title: 'Programming Basics', className: '10-A', subject: 'Computer Science', file: 'programming-basics.pdf', dueDate: dateOffset(-7) },
  { id: 'AS003', title: 'Commerce Project', className: '10-B', subject: 'Commerce', file: 'commerce-project.pdf', dueDate: dateOffset(-4) },
];

const seedTimetable = [
  { id: 'TT001', day: 'Monday', time: '09:00 AM', subject: 'Mathematics', teacher: 'Mr. Rajesh Kumar', className: '10-A' },
  { id: 'TT002', day: 'Tuesday', time: '11:00 AM', subject: 'Computer Science', teacher: 'Dr. Meena Iyer', className: '10-A' },
  { id: 'TT003', day: 'Wednesday', time: '02:00 PM', subject: 'Commerce', teacher: 'Ms. Anitha Rao', className: '10-B' },
  { id: 'TT004', day: 'Thursday', time: '09:00 AM', subject: 'Mathematics', teacher: 'Mr. Rajesh Kumar', className: '10-B' },
  { id: 'TT005', day: 'Friday', time: '11:00 AM', subject: 'Computer Science', teacher: 'Dr. Meena Iyer', className: '10-A' },
];

const seedUsers = [
  { id: 'U_ADMIN', name: ADMIN_NAME, email: LOGIN_CREDENTIALS.email, password: LOGIN_CREDENTIALS.password, role: 'admin' },
  ...seedTeachers.map((t, i) => ({ id: `U_T${i + 1}`, name: t.name, email: t.email, password: ROLE_PASSWORDS.teacher, role: 'teacher', teacherId: t.id })),
  ...seedStudents.map((s, i) => ({ id: `U_S${i + 1}`, name: s.name, email: s.email, password: ROLE_PASSWORDS.student, role: 'student', studentId: s.id })),
  ...seedStudents.map((s, i) => ({ id: `U_P${i + 1}`, name: `Parent of ${s.name}`, email: s.parentEmail, password: ROLE_PASSWORDS.parent, role: 'parent', studentId: s.id })),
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
  return value;
}

export function getList(key) {
  return load(key, []);
}

export function setList(key, list) {
  return save(key, list);
}

export function addItem(key, item) {
  const next = [...getList(key), item];
  return save(key, next);
}

export function updateItem(key, id, updates) {
  const next = getList(key).map((it) => (it.id === id ? { ...it, ...updates } : it));
  return save(key, next);
}

export function deleteItem(key, id) {
  const next = getList(key).filter((it) => it.id !== id);
  return save(key, next);
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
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

export function seedIfEmpty() {
  const seeds = {
    [STORAGE_KEYS.students]: seedStudents,
    [STORAGE_KEYS.teachers]: seedTeachers,
    [STORAGE_KEYS.classes]: seedClasses,
    [STORAGE_KEYS.attendance]: seedAttendance,
    [STORAGE_KEYS.fees]: seedFees,
    [STORAGE_KEYS.results]: seedResults,
    [STORAGE_KEYS.notices]: seedNotices,
    [STORAGE_KEYS.assignments]: seedAssignments,
    [STORAGE_KEYS.timetable]: seedTimetable,
    [STORAGE_KEYS.reports]: [],
    [STORAGE_KEYS.users]: seedUsers,
  };
  Object.entries(seeds).forEach(([key, value]) => {
    if (!localStorage.getItem(key)) save(key, value);
  });
  ensureLoginAccounts();
}

export function ensureLoginAccounts() {
  const users = getList(STORAGE_KEYS.users);
  const students = getList(STORAGE_KEYS.students);
  const teachers = getList(STORAGE_KEYS.teachers);
  let changed = false;

  const admin = {
    id: 'U_ADMIN', name: ADMIN_NAME, email: LOGIN_CREDENTIALS.email,
    password: LOGIN_CREDENTIALS.password, role: 'admin',
  };
  const adminIdx = users.findIndex((u) => u.role === 'admin');
  if (adminIdx === -1) {
    users.push(admin);
    changed = true;
  } else if (
    users[adminIdx].name !== admin.name ||
    (users[adminIdx].email || '').toLowerCase() !== admin.email.toLowerCase() ||
    users[adminIdx].password !== admin.password
  ) {
    users[adminIdx] = { ...users[adminIdx], ...admin };
    changed = true;
  }
  for (let i = users.length - 1; i >= 0; i--) {
    if (users[i].role === 'admin' && users[i].id !== 'U_ADMIN') {
      users.splice(i, 1);
      changed = true;
    }
  }

  const sync = (role, records, keyField, password) => {
    records.forEach((rec) => {
      const idx = users.findIndex((u) => u.role === role && u[keyField] === rec.id);
      const account = { name: rec.name, email: rec.email, password, role, [keyField]: rec.id };
      if (idx === -1) {
        users.push({ id: uid('U'), ...account });
        changed = true;
      } else if (
        users[idx].name !== account.name ||
        (users[idx].email || '').toLowerCase() !== (account.email || '').toLowerCase()
      ) {
        users[idx] = { ...users[idx], ...account };
        changed = true;
      }
    });
  };
  sync('teacher', teachers, 'teacherId', ROLE_PASSWORDS.teacher);
  sync('student', students, 'studentId', ROLE_PASSWORDS.student);
  sync('parent', students.map((s) => ({
    id: s.id, name: `Parent of ${s.name}`, email: s.parentEmail || `parent.${s.email || `${s.id}@parent.com`}`,
  })), 'studentId', ROLE_PASSWORDS.parent);

  if (changed) save(STORAGE_KEYS.users, users);
}
