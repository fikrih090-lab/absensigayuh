import React from 'react';
import { X, Calendar, Phone, Mail, Award, TrendingUp, CheckCircle, Clock, AlertTriangle, ShieldAlert } from 'lucide-react';
import { getAttendance } from '../data/mockData';

export default function EmployeeDetailModal({ employee, onClose, t, language }) {
  if (!employee) return null;

  // Fetch and calculate dynamic accumulated attendance logs for this employee
  const attendanceLogs = getAttendance().filter(log => log.employeeId === employee.id);
  
  let presents = attendanceLogs.filter(log => log.status === 'Present').length;
  let lates = attendanceLogs.filter(log => log.status === 'Late').length;
  let absents = attendanceLogs.filter(log => log.status === 'Absent').length;
  let leaves = attendanceLogs.filter(log => log.status === 'On Leave').length;
  let rate = 95;

  if (attendanceLogs.length > 0) {
    rate = Math.round(((presents + lates) / attendanceLogs.length) * 100);
  } else {
    // Generates realistic mock historical logs cycle based on stable employee ID hashes
    const hashes = employee.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    rate = 92 + (hashes % 8);
    presents = Math.round((20 * rate) / 100);
    lates = Math.round((20 * (100 - rate)) / 200);
    absents = Math.round((20 * (100 - rate)) / 400);
    leaves = 1;
  }

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white border border-[#E5E7EB] shadow-2xl rounded-premium max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {language === 'en' ? 'Employee Profile Detail' : 'Detail Profil Karyawan'}
          </span>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content (Scrollable) */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Avatar and basic stats */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <img 
                src={employee.photo} 
                alt={employee.name} 
                className="w-20 h-20 rounded-full object-cover border-2 border-slate-100 shadow-md"
              />
              <span className={`absolute bottom-0 right-0 w-4 h-4 border-2 border-white rounded-full ${
                employee.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'
              }`}></span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">{employee.name}</h3>
              <p className="text-xs text-slate-500 font-medium">{employee.role}</p>
              
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-600 rounded-md">
                  {employee.id}
                </span>
                <span className="px-2 py-0.5 bg-indigo-50 text-[10px] font-bold text-primary rounded-md">
                  {employee.department}
                </span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Bio info grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Email Address</span>
                <span className="font-semibold text-slate-700">{employee.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Phone Number</span>
                <span className="font-semibold text-slate-700">{employee.phone || 'N/A'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Join Date</span>
                <span className="font-semibold text-slate-700">{employee.joinDate || 'N/A'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Award className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Role Class</span>
                <span className="font-semibold text-slate-700">
                  {employee.status === 'Active' 
                    ? (language === 'en' ? 'Full Access Employee' : 'Akses Karyawan Penuh')
                    : (language === 'en' ? 'Deactivated' : 'Nonaktif')
                  }
                </span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Dynamic Accumulated Attendance Statistics Section */}
          <div className="space-y-3">
            <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest block">
              {language === 'en' ? 'Accumulated Attendance Registry' : 'Akumulasi Registrasi Kehadiran'}
            </span>

            {/* Attendance Rate Progress bar */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span>{language === 'en' ? 'Attendance Rate Score' : 'Skor Tingkat Kehadiran'}</span>
                </span>
                <span className="text-primary font-mono">{rate}%</span>
              </div>
              <div className="h-2 bg-slate-200/60 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-700 ${
                    rate >= 95 ? 'bg-emerald-500' : rate >= 85 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${rate}%` }}
                ></div>
              </div>
            </div>

            {/* Dynamic Status Counter Grid */}
            <div className="grid grid-cols-4 gap-3">
              <div className="bg-emerald-50/50 border border-emerald-100/70 p-2.5 rounded-xl text-center">
                <CheckCircle className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                <span className="text-[8px] font-bold text-slate-400 block uppercase">{t('present')}</span>
                <p className="text-sm font-extrabold text-emerald-700 mt-0.5">{presents}</p>
              </div>

              <div className="bg-amber-50/50 border border-amber-100/70 p-2.5 rounded-xl text-center">
                <Clock className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                <span className="text-[8px] font-bold text-slate-400 block uppercase">{t('late')}</span>
                <p className="text-sm font-extrabold text-amber-700 mt-0.5">{lates}</p>
              </div>

              <div className="bg-rose-50/50 border border-rose-100/70 p-2.5 rounded-xl text-center">
                <AlertTriangle className="w-4 h-4 text-rose-500 mx-auto mb-1" />
                <span className="text-[8px] font-bold text-slate-400 block uppercase">{t('absent')}</span>
                <p className="text-sm font-extrabold text-rose-700 mt-0.5">{absents}</p>
              </div>

              <div className="bg-indigo-50/50 border border-indigo-100/70 p-2.5 rounded-xl text-center">
                <Calendar className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
                <span className="text-[8px] font-bold text-slate-400 block uppercase">{language === 'en' ? 'Leave' : 'Cuti'}</span>
                <p className="text-sm font-extrabold text-indigo-700 mt-0.5">{leaves}</p>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Registered Face & Wireframe HUD Simulation */}
          <div className="bg-slate-950 rounded-2xl p-4 relative overflow-hidden flex items-center justify-between border border-slate-800">
            <div className="z-10">
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest block">AI Facial Credential</span>
              <h4 className="text-xs font-bold text-white mt-1">Biometric Hash Status</h4>
              <p className="text-[10px] text-slate-500 font-medium mt-1 leading-relaxed max-w-[240px]">
                {employee.faceRegistered 
                  ? "Facial geometry vector successfully recorded. SHA-256 local ledger locked." 
                  : "No biometric signature detected. Face scan registration required."}
              </p>
            </div>
            
            <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-xl relative flex items-center justify-center overflow-hidden z-10 shrink-0">
              {employee.faceRegistered ? (
                <div className="absolute inset-0 flex items-center justify-center text-emerald-400 opacity-60">
                  <svg className="w-12 h-12 animate-pulse-ring" fill="none" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3"/>
                    <circle cx="50" cy="50" r="2" fill="currentColor"/>
                    <circle cx="40" cy="45" r="1.5" fill="currentColor"/>
                    <circle cx="60" cy="45" r="1.5" fill="currentColor"/>
                    <circle cx="50" cy="62" r="1.5" fill="currentColor"/>
                    <path d="M 40,45 L 50,50 L 60,45 L 50,62 Z" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                  </svg>
                  <span className="absolute bottom-1 right-1 bg-emerald-500 text-white font-mono font-bold text-[8px] px-1 rounded">OK</span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-rose-500 gap-1 opacity-80">
                  <ShieldAlert className="w-6 h-6 animate-bounce" />
                  <span className="text-[8px] font-bold uppercase tracking-wider">Unmapped</span>
                </div>
              )}
            </div>
            <div className="absolute inset-0 grid-dots opacity-20 pointer-events-none"></div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150 cursor-pointer"
          >
            {language === 'en' ? 'Close Profile' : 'Tutup Profil'}
          </button>
        </div>
      </div>
    </div>
  );
}
