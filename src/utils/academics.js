import { STORAGE_KEYS, getList, load, save } from './storage';

export const subjectsByCourse = {
  'B.Sc Computer Science': ['Programming in C', 'Data Structures', 'Database Systems', 'Web Technologies', 'Mathematics'],
  'B.Com': ['Financial Accounting', 'Business Law', 'Economics', 'Taxation', 'Statistics'],
  'BBA': ['Principles of Management', 'Marketing', 'Finance', 'Organizational Behavior', 'Business Communication'],
};

export function marksFor(studentId, subjects) {
  const store = load('sms_marks', {});
  if (store[studentId]) return store[studentId];
  let seed = studentId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const generated = subjects.map((subject) => {
    seed = (seed * 37 + 13) % 97;
    return { subject, max: 100, marks: 58 + (seed % 40) };
  });
  store[studentId] = generated;
  save('sms_marks', store);
  return generated;
}

export const gradeOf = (pct) =>
  pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F';

export function getStudentAcademics(student) {
  const courses = getList(STORAGE_KEYS.courses);
  const attendance = getList(STORAGE_KEYS.attendance)
    .filter((r) => r.studentId === student.id)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const present = attendance.filter((r) => r.status === 'Present').length;
  const absent = attendance.filter((r) => r.status === 'Absent').length;
  const percentage = attendance.length ? Math.round((present / attendance.length) * 100) : 0;

  const subjects = subjectsByCourse[student.course] || ['Core Subject 1', 'Core Subject 2', 'Core Subject 3', 'Core Subject 4', 'Elective'];
  const marks = marksFor(student.id, subjects);
  const totalObtained = marks.reduce((sum, m) => sum + m.marks, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.max, 0);
  const resultPct = totalMax ? Math.round((totalObtained / totalMax) * 100) : 0;

  return {
    course: courses.find((c) => c.name === student.course) || null,
    attendance,
    present,
    absent,
    percentage,
    marks,
    totalObtained,
    totalMax,
    resultPct,
  };
}
