import React, { useState, useEffect } from 'react';
import { Search, Filter, Trash2, Calendar, FileSpreadsheet, Lock } from 'lucide-react';
import { getAttendance, saveAttendance, addActivity } from '../data/mockData';

export default function Attendance({ t, language, userRole }) {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const isEmployee = userRole === 'Employee';

  useEffect(() => {
    setLogs(getAttendance());
  }, []);

  const handleClearLog = (id) => {
    if (isEmployee) return; // Guard clause

    const confirmMsg = language === 'en' ? "Are you sure you want to remove this log entry?" : "Apakah Anda yakin ingin menghapus log masuk ini?";
    if (window.confirm(confirmMsg)) {
      const updated = logs.filter(l => l.id !== id);
      setLogs(updated);
      saveAttendance(updated);
      addActivity(`Deleted attendance log ID ${id}`, "warning");
    }
  };

  const handleExportCSV = () => {
    if (isEmployee) return; // Guard clause

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Log ID,Employee ID,Name,Department,Date,Check-In,Check-Out,Status,AI Confidence,Liveness\n";
    
    logs.forEach(log => {
      const row = [
        log.id,
        log.employeeId,
        `"${log.name}"`,
        log.department,
        log.date,
        log.checkIn || '—',
        log.checkOut || '—',
        log.status,
        log.confidence ? `${log.confidence}%` : 'N/A',
        log.liveness ? `${log.liveness}%` : 'N/A'
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aura_attendance_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addActivity("Exported attendance logs to CSV", "info");
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.name.toLowerCase().includes(search.toLowerCase()) ||
                          log.employeeId.toLowerCase().includes(search.toLowerCase()) ||
                          log.department.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? log.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Late':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Absent':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'On Leave':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none">
      
      {/* Title section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('attLogbook')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {isEmployee 
              ? (language === 'en' ? 'Review your own checked biometric entries.' : 'Tinjau catatan kehadiran biometrik Anda sendiri.')
              : t('attSub')
            }
          </p>
        </div>
        
        {/* Hide export options in Employee Mode */}
        {!isEmployee && (
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t('exportLogsCsv')}</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div className="flex-1 max-w-md relative group">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          </span>
          <input
            type="text"
            placeholder={isEmployee ? (language === 'en' ? 'Search by your name or ID...' : 'Cari dengan nama atau ID Anda...') : t('searchLogsPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all duration-200"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-200 text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
        >
          <option value="">{t('allLogsStatus')}</option>
          <option value="Present">{t('present')}</option>
          <option value="Late">{t('late')}</option>
          <option value="Absent">{t('absent')}</option>
          <option value="On Leave">{t('onLeave')}</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider bg-slate-50/50">
                <th className="px-6 py-4">{language === 'en' ? 'Employee' : 'Karyawan'}</th>
                <th className="px-6 py-4">{t('deptCol')}</th>
                <th className="px-6 py-4">{language === 'en' ? 'Date' : 'Tanggal'}</th>
                <th className="px-6 py-4">{language === 'en' ? 'Check-In' : 'Masuk'}</th>
                <th className="px-6 py-4">{language === 'en' ? 'Check-Out' : 'Keluar'}</th>
                <th className="px-6 py-4">{language === 'en' ? 'Biometrics' : 'Biometrik'}</th>
                <th className="px-6 py-4">{t('statusCol')}</th>
                
                {/* Hide action column in employee mode */}
                {!isEmployee && (
                  <th className="px-6 py-4 text-right">{t('actionsCol')}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/30 transition-colors animate-fade-in">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800 text-sm">{log.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{log.employeeId}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-semibold">{log.department}</td>
                    <td className="px-6 py-4 text-slate-600 flex items-center gap-1.5 py-5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{log.date}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-bold">{log.checkIn || '—'}</td>
                    <td className="px-6 py-4 text-slate-700 font-bold">{log.checkOut || '—'}</td>
                    <td className="px-6 py-4">
                      {log.confidence ? (
                        <div>
                          <p className="text-slate-800 font-bold">Conf: {log.confidence}%</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">Liveness: {log.liveness}%</p>
                        </div>
                      ) : (
                        <span className="text-slate-400 font-semibold">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${getStatusBadgeClass(log.status)}`}>
                        {language === 'en' ? log.status : t(log.status.toLowerCase())}
                      </span>
                    </td>
                    
                    {/* Hide delete button in employee mode */}
                    {!isEmployee && (
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleClearLog(log.id)}
                          title={t('delete')}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isEmployee ? 7 : 8} className="px-6 py-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h5 className="text-sm font-bold text-slate-700">{t('noLogs')}</h5>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
