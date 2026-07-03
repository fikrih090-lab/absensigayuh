import React from 'react';
import { 
  LayoutDashboard, 
  Clock, 
  Users, 
  FolderTree, 
  BarChart3, 
  CalendarDays, 
  Camera, 
  ScrollText, 
  Settings as SettingsIcon,
  Sparkles
} from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView, pendingLeavesCount = 0, t, language, userRole }) {
  
  // Full list of menu items
  const allMenuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'attendance', label: t('attendance'), icon: Clock },
    { id: 'employees', label: t('employees'), icon: Users },
    { id: 'departments', label: t('departments'), icon: FolderTree },
    { id: 'reports', label: t('reports'), icon: BarChart3 },
    { 
      id: 'leave', 
      label: t('leave'), 
      icon: CalendarDays,
      badge: pendingLeavesCount > 0 ? pendingLeavesCount : null
    },
    { 
      id: 'camera', 
      label: t('camera'), 
      icon: Camera, 
      highlight: true,
      badge: t('live')
    },
    { id: 'logs', label: t('logs'), icon: ScrollText },
    { id: 'settings', label: t('settings'), icon: SettingsIcon },
  ];

  // If in Employee mode, only show AI Camera and Attendance logs views
  const menuItems = userRole === 'Employee' 
    ? allMenuItems.filter(item => item.id === 'camera' || item.id === 'attendance')
    : allMenuItems;

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-[#E5E7EB] dark:border-slate-800 flex flex-col h-screen sticky top-0 animate-fade-in select-none transition-colors duration-200">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-[#E5E7EB] dark:border-slate-800 gap-2.5">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">AURA</h1>
          <span className="text-[10px] font-semibold text-primary dark:text-indigo-400 uppercase tracking-widest mt-1 block">
            {language === 'en' ? 'Face recognition' : 'Pengenal Wajah'}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer ${
                isActive 
                  ? 'bg-primary text-white shadow-sm shadow-primary/15' 
                  : item.highlight 
                    ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 hover:text-indigo-700 dark:hover:text-indigo-300' 
                    : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-350'
                }`} />
                <span>{item.label}</span>
              </div>
              
              {item.badge && (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  isActive 
                    ? 'bg-white/20 text-white' 
                    : item.id === 'camera' 
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 animate-pulse' 
                      : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/50 text-primary dark:text-indigo-300 font-bold flex items-center justify-center text-sm shadow-inner border border-white dark:border-slate-800">
              {userRole === 'Admin' ? 'JD' : 'GE'}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {userRole === 'Admin' ? 'John Doe' : t('guestEmployee')}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
              {userRole === 'Admin' 
                ? (language === 'en' ? 'System Administrator' : 'Administrator Sistem')
                : (language === 'en' ? 'Read-only Terminal' : 'Terminal Baca-Saja')}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
