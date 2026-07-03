import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Calendar, 
  ChevronRight, 
  Camera, 
  UserPlus, 
  FileSpreadsheet, 
  CalendarPlus, 
  Gift, 
  Flag 
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { getEmployees, getAttendance, getHolidays } from '../data/mockData';

export default function Dashboard({ setCurrentView, setSelectedEmployee, t, language }) {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    setEmployees(getEmployees());
    setAttendance(getAttendance());
    setHolidays(getHolidays());
    
    // Check if system is currently dark mode
    setIsDarkMode(document.documentElement.classList.contains('dark'));

    // Listen to theme switch clicks
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const todayDateStr = "2026-06-29";
  const activeEmployees = employees.filter(emp => emp.status === 'Active');
  const totalEmployeesCount = activeEmployees.length;

  const todayLogs = attendance.filter(log => log.date === todayDateStr);
  const presentCount = todayLogs.filter(log => log.status === 'Present').length;
  const lateCount = todayLogs.filter(log => log.status === 'Late').length;
  const absentCount = todayLogs.filter(log => log.status === 'Absent').length;
  const onLeaveCount = todayLogs.filter(log => log.status === 'On Leave').length;
  
  const unaccountedCount = Math.max(0, totalEmployeesCount - (presentCount + lateCount + absentCount + onLeaveCount));
  const finalAbsentCount = absentCount + unaccountedCount;

  const attendancePercentage = totalEmployeesCount > 0 
    ? Math.round(((presentCount + lateCount) / totalEmployeesCount) * 100) 
    : 0;

  const trendData = [
    { name: 'Mon', Present: 5, Late: 1, Absent: 1 },
    { name: 'Tue', Present: 6, Late: 0, Absent: 1 },
    { name: 'Wed', Present: 4, Late: 2, Absent: 1 },
    { name: 'Thu', Present: 5, Late: 1, Absent: 1 },
    { name: 'Fri', Present: 6, Late: 1, Absent: 0 },
    { name: 'Sat', Present: 2, Late: 0, Absent: 5 },
    { name: 'Today', Present: presentCount, Late: lateCount, Absent: finalAbsentCount }
  ];

  const upcomingBirthdays = employees
    .filter(emp => emp.birthday && emp.status === 'Active')
    .map(emp => {
      const [m, d] = emp.birthday.split('-');
      return { ...emp, month: parseInt(m), day: parseInt(d) };
    })
    .sort((a, b) => a.month - b.month || a.day - b.day)
    .slice(0, 3);

  const upcomingHolidays = holidays.slice(0, 3);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-250 dark:border-emerald-900';
      case 'Late':
        return 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-250 dark:border-amber-900';
      case 'Absent':
        return 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-250 dark:border-rose-900';
      case 'On Leave':
        return 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border-indigo-250 dark:border-indigo-900';
      default:
        return 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border-slate-200 dark:border-slate-700';
    }
  };

  const handleRowClick = (empId) => {
    const emp = employees.find(e => e.id === empId);
    if (emp) {
      setSelectedEmployee(emp);
      setCurrentView('employees');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none">
      
      {/* Page Title Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t('dbTitle')}</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">{t('dbSubtitle')}</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Total Employees */}
        <div className="premium-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">{t('kpiTotal')}</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{totalEmployeesCount}</h3>
            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1">{t('kpiRegisteredStaff')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-primary dark:text-indigo-300 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Present Today */}
        <div className="premium-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">{t('kpiPresent')}</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{presentCount}</h3>
            <p className="text-[10px] font-semibold text-emerald-500 dark:text-emerald-400 mt-1">{t('kpiOntimeChecks')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Late */}
        <div className="premium-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">{t('kpiLate')}</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{lateCount}</h3>
            <p className="text-[10px] font-semibold text-amber-500 dark:text-amber-400 mt-1">{t('kpiReviewRequired')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Absent */}
        <div className="premium-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">{t('kpiAbsent')}</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{finalAbsentCount}</h3>
            <p className="text-[10px] font-semibold text-rose-500 dark:text-rose-400 mt-1">{t('kpiUnreported')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        {/* On Leave */}
        <div className="premium-card p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">{t('kpiLeave')}</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{onLeaveCount}</h3>
            <p className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 mt-1">{t('kpiApprovedRequests')}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Charts & Analytics section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Line Chart */}
        <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-6 lg:col-span-2 flex flex-col justify-between transition-colors duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">{t('weeklyTrend')}</h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{t('weeklyTrendSub')}</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span>{t('present')}</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-500 dark:text-amber-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span>{t('late')}</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e293b' : '#F1F5F9'} vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke={isDarkMode ? '#475569' : '#94A3B8'} 
                  fontSize={10} 
                  fontWeight={550} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke={isDarkMode ? '#475569' : '#94A3B8'} 
                  fontSize={10} 
                  fontWeight={550} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip 
                  contentStyle={{ 
                    background: isDarkMode ? '#0f172a' : '#FFFFFF', 
                    border: isDarkMode ? '1px solid #1e293b' : '1px solid #E2E8F0', 
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: isDarkMode ? '#f8fafc' : '#1e293b',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Present" 
                  stroke="#10B981" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 1, stroke: isDarkMode ? '#0f172a' : '#FFFFFF', fill: '#10B981' }} 
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Late" 
                  stroke="#F59E0B" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 1, stroke: isDarkMode ? '#0f172a' : '#FFFFFF', fill: '#F59E0B' }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gauge / Circular Attendance Progress */}
        <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-6 flex flex-col justify-between items-center text-center transition-colors duration-200">
          <div className="w-full text-left">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">{t('attendancePercentageLabel')}</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{t('attendanceRateSub')}</p>
          </div>

          <div className="relative my-6 flex items-center justify-center">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                stroke={isDarkMode ? '#1e293b' : '#F1F5F9'}
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                stroke="#4F46E5"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * attendancePercentage) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{attendancePercentage}%</span>
              <span className="text-[8px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mt-0.5">{language === 'en' ? 'Present today' : 'Hadir hari ini'}</span>
            </div>
          </div>

          <div className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3 rounded-2xl flex items-center justify-between text-xs font-semibold">
            <div className="text-left">
              <span className="text-slate-400 dark:text-slate-500 block text-[9px] uppercase font-bold">{t('targetRate')}</span>
              <span className="text-slate-700 dark:text-slate-300">{t('minTarget')}</span>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
              attendancePercentage >= 95 ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300' : 'bg-indigo-50 dark:bg-indigo-950/30 text-primary dark:text-indigo-300'
            }`}>
              {attendancePercentage >= 95 ? t('optimal') : t('needsReview')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Bottom Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Attendance Table */}
        <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-6 lg:col-span-2 flex flex-col justify-between transition-colors duration-200">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">{t('recentLogsTitle')}</h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{t('recentLogsSub')}</p>
              </div>
              <button 
                onClick={() => setCurrentView('attendance')}
                className="flex items-center gap-1 text-[11px] text-primary dark:text-indigo-400 font-bold hover:underline cursor-pointer"
              >
                <span>{t('viewLogbook')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 dark:text-slate-500 font-bold text-[10px] uppercase tracking-wider bg-slate-50/50 dark:bg-slate-900/50">
                    <th className="pb-3">{language === 'en' ? 'Employee' : 'Karyawan'}</th>
                    <th className="pb-3">{t('deptCol')}</th>
                    <th className="pb-3">{language === 'en' ? 'Check-In' : 'Masuk'}</th>
                    <th className="pb-3">{language === 'en' ? 'Check-Out' : 'Keluar'}</th>
                    <th className="pb-3 text-right">{t('statusCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-55 dark:divide-slate-850">
                  {todayLogs.slice(0, 4).map((log) => {
                    const emp = employees.find(e => e.id === log.employeeId) || {};
                    return (
                      <tr 
                        key={log.id} 
                        onClick={() => handleRowClick(log.employeeId)}
                        className="group hover:bg-slate-50/50 dark:hover:bg-slate-850/50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 flex items-center gap-3">
                          <img 
                            src={emp.photo || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'} 
                            alt={log.name} 
                            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 object-cover shadow-sm group-hover:scale-105 transition-transform" 
                          />
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary dark:group-hover:text-indigo-400 transition-colors">{log.name}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">{log.employeeId}</p>
                          </div>
                        </td>
                        <td className="py-3 text-slate-500 dark:text-slate-400">{log.department}</td>
                        <td className="py-3 text-slate-600 dark:text-slate-300 font-medium">{log.checkIn || '—'}</td>
                        <td className="py-3 text-slate-600 dark:text-slate-300 font-medium">{log.checkOut || '—'}</td>
                        <td className="py-3 text-right">
                          <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${getStatusBadgeClass(log.status)}`}>
                            {language === 'en' ? log.status : t(log.status.toLowerCase())}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right side widgets stack */}
        <div className="space-y-6 flex flex-col">
          {/* Quick Actions Panel */}
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-5 transition-colors duration-200">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">{t('quickActions')}</h4>
            <div className="grid grid-cols-2 gap-3.5">
              <button 
                onClick={() => setCurrentView('camera')}
                className="p-3 bg-indigo-50/60 dark:bg-indigo-950/20 hover:bg-primary dark:hover:bg-indigo-600 hover:text-white border border-indigo-100/50 dark:border-indigo-900/30 text-primary dark:text-indigo-300 font-bold rounded-xl text-[11px] flex flex-col items-center gap-2 group transition-all duration-200 cursor-pointer"
              >
                <Camera className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                <span>{t('launchAICam')}</span>
              </button>

              <button 
                onClick={() => setCurrentView('employees')}
                className="p-3 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-[11px] flex flex-col items-center gap-2 group transition-all duration-200 cursor-pointer"
              >
                <UserPlus className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                <span>{t('addEmployee')}</span>
              </button>

              <button 
                onClick={() => setCurrentView('reports')}
                className="p-3 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-[11px] flex flex-col items-center gap-2 group transition-all duration-200 cursor-pointer"
              >
                <FileSpreadsheet className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                <span>{t('exportLogs')}</span>
              </button>

              <button 
                onClick={() => setCurrentView('leave')}
                className="p-3 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-[11px] flex flex-col items-center gap-2 group transition-all duration-200 cursor-pointer"
              >
                <CalendarPlus className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                <span>{t('applyLeave')}</span>
              </button>
            </div>
          </div>

          {/* Birthday Widget */}
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-5 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-3">
              <Gift className="w-4.5 h-4.5 text-indigo-500 animate-bounce" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('upcomingBirthdays')}</h4>
            </div>
            <div className="space-y-3">
              {upcomingBirthdays.map((emp) => (
                <div key={emp.id} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-colors">
                  <div className="flex items-center gap-2.5">
                    <img src={emp.photo} alt={emp.name} className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{emp.name}</p>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500">{emp.department}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded-md">
                    {emp.birthday === todayDateStr.substring(5) ? `${t('today')} 🎉` : emp.birthday}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Holidays Widget */}
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-premium shadow-sm p-5 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-4.5 h-4.5 text-emerald-500" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('upcomingHolidays')}</h4>
            </div>
            <div className="space-y-3">
              {upcomingHolidays.map((holiday) => (
                <div key={holiday.id} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-colors">
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{holiday.name}</p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500">
                      {holiday.type === 'National' ? t('nationalHoliday') : t('companyHoliday')}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-350 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded-md">
                    {holiday.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
