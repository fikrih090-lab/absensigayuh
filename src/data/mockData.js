// Initial static data to populate localStorage if empty
const INITIAL_EMPLOYEES = [
  {
    id: "EMP-001",
    name: "Sarah Connor",
    email: "sarah.c@aurahr.ai",
    department: "Human Resources",
    role: "HR Director",
    status: "Active",
    birthday: "07-02", // July 2
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    joinDate: "2024-01-15",
    phone: "+1 (555) 123-4567"
  },
  {
    id: "EMP-002",
    name: "Alex Rivera",
    email: "alex.r@aurahr.ai",
    department: "Engineering",
    role: "Lead Software Architect",
    status: "Active",
    birthday: "06-30", // June 30 (Tomorrow!)
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    joinDate: "2023-05-10",
    phone: "+1 (555) 234-5678"
  },
  {
    id: "EMP-003",
    name: "Jessica Chen",
    email: "jessica.c@aurahr.ai",
    department: "Design",
    role: "Senior UI/UX Designer",
    status: "Active",
    birthday: "07-15", // July 15
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    joinDate: "2024-03-01",
    phone: "+1 (555) 345-6789"
  },
  {
    id: "EMP-004",
    name: "Marcus Vance",
    email: "marcus.v@aurahr.ai",
    department: "Product",
    role: "VP of Product",
    status: "Active",
    birthday: "08-11",
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    joinDate: "2023-11-20",
    phone: "+1 (555) 456-7890"
  },
  {
    id: "EMP-005",
    name: "Sofia Rodriguez",
    email: "sofia.r@aurahr.ai",
    department: "Engineering",
    role: "Frontend Engineer",
    status: "Active",
    birthday: "12-05",
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    joinDate: "2024-02-10",
    phone: "+1 (555) 567-8901"
  },
  {
    id: "EMP-006",
    name: "David Kim",
    email: "david.k@aurahr.ai",
    department: "Engineering",
    role: "Backend Engineer",
    status: "Active",
    birthday: "04-22",
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    joinDate: "2024-04-01",
    phone: "+1 (555) 678-9012"
  },
  {
    id: "EMP-007",
    name: "Emily Watson",
    email: "emily.w@aurahr.ai",
    department: "Marketing",
    role: "Growth Marketer",
    status: "Active",
    birthday: "07-01", // July 1
    faceRegistered: true,
    photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    joinDate: "2023-08-15",
    phone: "+1 (555) 789-0123"
  },
  {
    id: "EMP-008",
    name: "Jason Bourne",
    email: "jason.b@aurahr.ai",
    department: "Security",
    role: "Security Coordinator",
    status: "Inactive",
    birthday: "09-18",
    faceRegistered: false,
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80", // placeholder
    joinDate: "2024-05-01",
    phone: "+1 (555) 890-1234"
  }
];

const INITIAL_ATTENDANCE = [
  {
    id: "LOG-101",
    employeeId: "EMP-001",
    name: "Sarah Connor",
    department: "Human Resources",
    date: "2026-06-29",
    checkIn: "08:14 AM",
    checkOut: "05:02 PM",
    status: "Present",
    confidence: 99.8,
    liveness: 99.7,
    matchScore: 0.98
  },
  {
    id: "LOG-102",
    employeeId: "EMP-002",
    name: "Alex Rivera",
    department: "Engineering",
    date: "2026-06-29",
    checkIn: "08:48 AM",
    checkOut: null,
    status: "Late",
    confidence: 98.9,
    liveness: 99.2,
    matchScore: 0.95
  },
  {
    id: "LOG-103",
    employeeId: "EMP-003",
    name: "Jessica Chen",
    department: "Design",
    date: "2026-06-29",
    checkIn: "08:22 AM",
    checkOut: "05:00 PM",
    status: "Present",
    confidence: 99.5,
    liveness: 99.6,
    matchScore: 0.97
  },
  {
    id: "LOG-104",
    employeeId: "EMP-005",
    name: "Sofia Rodriguez",
    department: "Engineering",
    date: "2026-06-29",
    checkIn: "08:10 AM",
    checkOut: null,
    status: "Present",
    confidence: 99.9,
    liveness: 99.8,
    matchScore: 0.99
  },
  {
    id: "LOG-105",
    employeeId: "EMP-007",
    name: "Emily Watson",
    department: "Marketing",
    date: "2026-06-29",
    checkIn: null,
    checkOut: null,
    status: "On Leave",
    confidence: null,
    liveness: null,
    matchScore: null
  },
  {
    id: "LOG-106",
    employeeId: "EMP-006",
    name: "David Kim",
    department: "Engineering",
    date: "2026-06-29",
    checkIn: null,
    checkOut: null,
    status: "Absent",
    confidence: null,
    liveness: null,
    matchScore: null
  }
];

const INITIAL_DEPARTMENTS = [
  { id: "DEP-1", name: "Engineering", manager: "Alex Rivera", count: 3, attendanceRate: 94.5, role: "Write" },
  { id: "DEP-2", name: "Human Resources", manager: "Sarah Connor", count: 1, attendanceRate: 98.2, role: "Admin" },
  { id: "DEP-3", name: "Design", manager: "Jessica Chen", count: 1, attendanceRate: 96.0, role: "Write" },
  { id: "DEP-4", name: "Product", manager: "Marcus Vance", count: 1, attendanceRate: 92.8, role: "Read" },
  { id: "DEP-5", name: "Marketing", manager: "Emily Watson", count: 1, attendanceRate: 95.1, role: "Read" },
  { id: "DEP-6", name: "Security", manager: "N/A", count: 1, attendanceRate: 0, role: "Admin" }
];

const INITIAL_HOLIDAYS = [
  { id: "HOL-1", name: "Independence Day", date: "2026-07-04", type: "National" },
  { id: "HOL-2", name: "Company Anniversary", date: "2026-08-15", type: "Company" },
  { id: "HOL-3", name: "Labor Day", date: "2026-09-07", type: "National" }
];

const INITIAL_LEAVES = [
  {
    id: "LV-201",
    employeeId: "EMP-007",
    name: "Emily Watson",
    department: "Marketing",
    type: "Sick Leave",
    startDate: "2026-06-29",
    endDate: "2026-06-30",
    reason: "Flu and fever",
    status: "Approved"
  },
  {
    id: "LV-202",
    employeeId: "EMP-004",
    name: "Marcus Vance",
    department: "Product",
    type: "Annual Leave",
    startDate: "2026-07-02",
    endDate: "2026-07-06",
    reason: "Family vacation",
    status: "Pending"
  }
];

const INITIAL_SETTINGS = {
  recognitionThreshold: 0.85,
  livenessThreshold: 0.90,
  workingHourStart: "08:30",
  workingHourEnd: "17:30",
  gracePeriod: 15,
  officeLatitude: -6.2088,
  officeLongitude: 106.8456,
  radiusDistance: 100,
  selectedCamera: "Built-in FaceTime HD Camera"
};

const INITIAL_ACTIVITIES = [
  { id: "ACT-001", timestamp: "10:32 AM", type: "info", message: "AI Camera calibration completed successfully", severity: "info" },
  { id: "ACT-002", timestamp: "08:48 AM", type: "success", message: "Attendance verified: Alex Rivera (Late)", severity: "success" },
  { id: "ACT-003", timestamp: "08:22 AM", type: "success", message: "Attendance verified: Jessica Chen (Present)", severity: "success" },
  { id: "ACT-004", timestamp: "08:14 AM", type: "success", message: "Attendance verified: Sarah Connor (Present)", severity: "success" },
  { id: "ACT-005", timestamp: "07:30 AM", type: "warning", message: "GPS Geofencing warning: High signal drift detected", severity: "warning" }
];

// Helper functions for localStorage persistence
const getOrSetLocalStorage = (key, initialValue) => {
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing localStorage key " + key, e);
    }
  }
  localStorage.setItem(key, JSON.stringify(initialValue));
  return initialValue;
};

export const getEmployees = () => getOrSetLocalStorage("aura_employees", INITIAL_EMPLOYEES);
export const saveEmployees = (employees) => localStorage.setItem("aura_employees", JSON.stringify(employees));

export const getAttendance = () => getOrSetLocalStorage("aura_attendance", INITIAL_ATTENDANCE);
export const saveAttendance = (records) => localStorage.setItem("aura_attendance", JSON.stringify(records));

export const getDepartments = () => getOrSetLocalStorage("aura_departments", INITIAL_DEPARTMENTS);
export const saveDepartments = (depts) => localStorage.setItem("aura_departments", JSON.stringify(depts));

export const getHolidays = () => getOrSetLocalStorage("aura_holidays", INITIAL_HOLIDAYS);
export const getLeaves = () => getOrSetLocalStorage("aura_leaves", INITIAL_LEAVES);
export const saveLeaves = (leaves) => localStorage.setItem("aura_leaves", JSON.stringify(leaves));

export const getSettings = () => getOrSetLocalStorage("aura_settings", INITIAL_SETTINGS);
export const saveSettings = (settings) => localStorage.setItem("aura_settings", JSON.stringify(settings));

export const getActivities = () => getOrSetLocalStorage("aura_activities", INITIAL_ACTIVITIES);
export const addActivity = (message, severity = "info") => {
  const current = getActivities();
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const newAct = {
    id: `ACT-${Date.now()}`,
    timestamp: timeStr,
    type: severity,
    message,
    severity
  };
  const updated = [newAct, ...current].slice(0, 50); // Keep last 50 logs
  localStorage.setItem("aura_activities", JSON.stringify(updated));
  return updated;
};

// Seed utility to reset data
export const resetToDefault = () => {
  localStorage.setItem("aura_employees", JSON.stringify(INITIAL_EMPLOYEES));
  localStorage.setItem("aura_attendance", JSON.stringify(INITIAL_ATTENDANCE));
  localStorage.setItem("aura_departments", JSON.stringify(INITIAL_DEPARTMENTS));
  localStorage.setItem("aura_holidays", JSON.stringify(INITIAL_HOLIDAYS));
  localStorage.setItem("aura_leaves", JSON.stringify(INITIAL_LEAVES));
  localStorage.setItem("aura_settings", JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem("aura_activities", JSON.stringify(INITIAL_ACTIVITIES));
  window.location.reload();
};
