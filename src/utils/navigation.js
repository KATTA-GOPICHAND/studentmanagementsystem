export const ROLE_NAV = {
  admin: [
    { key: 'manage-students', label: 'Manage Students' },
    { key: 'manage-teachers', label: 'Manage Teachers' },
    { key: 'classes-subjects', label: 'Classes & Subjects' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'fees', label: 'Fees' },
    { key: 'exams-results', label: 'Exams & Results' },
    { key: 'generate-reports', label: 'Generate Reports' },
    { key: 'manage-notices', label: 'Manage Notices' },
    { key: 'view-reports', label: 'View Reports' },
  ],
  teacher: [
    { key: 'view-classes', label: 'View Classes' },
    { key: 'mark-attendance', label: 'Mark Attendance' },
    { key: 'enter-marks', label: 'Enter Marks' },
    { key: 'upload-assignments', label: 'Upload Assignments' },
    { key: 'publish-notices', label: 'Publish Notices' },
    { key: 'save-data', label: 'Save Data' },
  ],
  student: [
    { key: 'view-profile', label: 'View Profile' },
    { key: 'check-attendance', label: 'Check Attendance' },
    { key: 'view-timetable', label: 'View Timetable' },
    { key: 'check-marks-results', label: 'Check Marks & Results' },
    { key: 'view-fee-details', label: 'View Fee Details' },
    { key: 'access-assignments', label: 'Access Assignments' },
    { key: 'view-details', label: 'View Details' },
  ],
  parent: [
    { key: 'view-child-profile', label: 'View Child Profile' },
    { key: 'monitor-attendance', label: 'Monitor Attendance' },
    { key: 'check-results', label: 'Check Results' },
    { key: 'view-fee-status', label: 'View Fee Status' },
    { key: 'read-notices', label: 'Read Notices' },
    { key: 'get-information', label: 'Get Information' },
  ],
};

export const ROLE_LABELS = { admin: 'Admin', teacher: 'Teacher', student: 'Student', parent: 'Parent' };
