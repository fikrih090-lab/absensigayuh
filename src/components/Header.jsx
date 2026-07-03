import React, { useState, useEffect } from 'react';
import { Bell, Search, Calendar, RefreshCw, CheckCircle2, ShieldCheck, Eye, Sun, Moon } from 'lucide-react';
import { getActivities, resetToDefault } from '../data/mockData';

export default function Header({ onSearch, t, language, setLanguage, userRole, setUserRole, theme, setTheme }) {
  const [time, setTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Clock tick
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Fetch logs for notifications
    setLogs(getActivities().slice(0, 5));

    // Listen for custom events to refresh logs
    const handleLogUpdate = () => {
      setLogs(getActivities().slice(0, 5));
    };
    window.addEventListener('aura_log_update', handleLogUpdate);

    return () => {
      clearInterval(timer);
      window.removeEventListener('aura_log_update', handleLogUpdate);
    };
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <header className="h-16 w-full glass-header dark:bg-slate-950/75 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-40 select-none transition-colors duration-200">
      {/* Search Input */}
      <div className="w-80 relative group">
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 group-focus-within:text-primary transition-colors" />
        </span>
        <input
          type="text"
          placeholder={t('searchBarPlaceholder')}
          onChange={(e) => onSearch && onSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 dark:text-slate-200 transition-all duration-200"
        />
      </div>

      {/* Right Navbar Controls */}
      <div className="flex items-center gap-6">
        
        {/* System Access Role Toggle Switch */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('systemRole')}:</span>
          <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
            <button 
              type="button"
              onClick={() => setUserRole('Admin')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                userRole === 'Admin' 
                  ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Admin</span>
            </button>
            <button 
              type="button"
              onClick={() => setUserRole('Employee')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                userRole === 'Employee' 
                  ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>{language === 'en' ? 'Read-only' : 'Baca Saja'}</span>
            </button>
          </div>
        </div>

        {/* Language Selection Switch Pill */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
          <button 
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
              language === 'en' ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            EN
          </button>
          <button 
            type="button"
            onClick={() => setLanguage('id')}
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
              language === 'id' ? 'bg-white dark:bg-slate-850 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            ID
          </button>
        </div>

        {/* Dark/Light Mode Theme Toggle Button */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 rounded-xl transition-all duration-200 cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-500 animate-pulse-ring" /> : <Moon className="w-4.5 h-4.5 text-slate-600" />}
        </button>

        {/* Real-time Clock */}
        <div className="flex items-center gap-2.5 text-slate-500 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 rounded-xl">
          <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          <span className="text-xs font-semibold select-all font-mono dark:text-slate-350">
            {formatDate(time)} • {formatTime(time)}
          </span>
        </div>

        {/* Sync/Reset Data Utility */}
        <button
          onClick={resetToDefault}
          title="Reset to default data"
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 rounded-xl transition-all duration-200 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Notifications Panel */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-905/50 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-all duration-200 relative ${
              showNotifications ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800' : ''
            }`}
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white dark:ring-slate-950"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-lg rounded-2xl py-3 z-50 overflow-hidden animate-fade-in">
              <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('recentAlerts')}</span>
                <span className="text-[10px] text-primary dark:text-indigo-400 font-semibold cursor-pointer hover:underline">{t('markRead')}</span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {logs.map((log) => (
                  <div key={log.id} className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-850 border-b border-slate-50 dark:border-slate-850 last:border-0 flex gap-2.5 transition-colors">
                    <div className="mt-0.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${
                        log.severity === 'success' ? 'text-emerald-500' : log.severity === 'warning' ? 'text-amber-500' : 'text-indigo-500'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{log.message}</p>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium mt-0.5 block">{log.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Separator */}
        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800"></div>

        {/* User Profile Summary */}
        <div className="flex items-center gap-3 animate-fade-in">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {userRole === 'Admin' ? 'John Doe' : t('guestEmployee')}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {userRole === 'Admin' ? t('adminLabel') : t('readOnlyMode')}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-indigo-150 border-2 border-white dark:border-slate-900 cursor-pointer hover:opacity-90 transition-opacity">
            {userRole === 'Admin' ? 'JD' : 'GE'}
          </div>
        </div>
      </div>
    </header>
  );
}
