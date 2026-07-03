import React, { useState, useEffect } from 'react';
import { Trash2, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { getActivities, addActivity } from '../data/mockData';

export default function ActivityLogs({ t, language }) {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setLogs(getActivities());
  }, []);

  const handleClearLogs = () => {
    const confirmMsg = language === 'en' ? "Are you sure you want to clear all activity logs?" : "Apakah Anda yakin ingin menghapus semua log aktivitas?";
    if (window.confirm(confirmMsg)) {
      localStorage.setItem("aura_activities", JSON.stringify([]));
      setLogs([]);
      addActivity("Activity audit ledger cleared manually", "warning");
      setLogs(getActivities());
      window.dispatchEvent(new Event('aura_log_update'));
    }
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    return log.severity === filter;
  });

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default:
        return <Info className="w-4 h-4 text-indigo-500" />;
    }
  };

  const getSeverityClass = (sev) => {
    switch (sev) {
      case 'success':
        return 'bg-emerald-50 border-emerald-100 text-emerald-700';
      case 'warning':
        return 'bg-amber-50 border-amber-100 text-amber-700';
      default:
        return 'bg-indigo-50 border-indigo-100 text-primary';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('actTitle')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('actSub')}</p>
        </div>
        <button
          onClick={handleClearLogs}
          className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t('clearLogs')}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm flex flex-wrap gap-3">
        {['all', 'info', 'success', 'warning'].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              filter === type 
                ? 'bg-primary text-white border-primary shadow-sm shadow-primary/10' 
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            {type.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Timeline Logs List */}
      <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6">
        <div className="relative border-l border-slate-100 pl-6 space-y-6">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log) => (
              <div key={log.id} className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-fade-in">
                <span className="absolute -left-[31px] bg-white p-0.5 rounded-full border border-slate-150">
                  {getSeverityIcon(log.severity)}
                </span>
                
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800 leading-relaxed">{log.message}</p>
                  <span className="text-[10px] text-slate-400 font-medium block font-mono">{log.id}</span>
                </div>

                <div className="flex items-center gap-3.5 shrink-0 self-start sm:self-center">
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border ${getSeverityClass(log.severity)}`}>
                    {log.severity.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold font-mono">{log.timestamp}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs font-semibold">
              No activity logs recorded matching query.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
