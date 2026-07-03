import React, { useState, useEffect } from 'react';
import { FileDown, Printer, BarChart3, PieChart as PieIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getAttendance, getEmployees, addActivity } from '../data/mockData';

export default function Reports({ t, language }) {
  const [logs, setLogs] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('2026-06');

  useEffect(() => {
    setLogs(getAttendance());
  }, []);

  const statusCounts = logs.reduce((acc, log) => {
    acc[log.status] = (acc[log.status] || 0) + 1;
    return acc;
  }, { Present: 0, Late: 0, Absent: 0, 'On Leave': 0 });

  const pieData = [
    { name: t('present'), value: statusCounts.Present, color: '#10B981' },
    { name: t('late'), value: statusCounts.Late, color: '#F59E0B' },
    { name: t('absent'), value: statusCounts.Absent, color: '#EF4444' },
    { name: t('onLeave'), value: statusCounts['On Leave'], color: '#4F46E5' },
  ].filter(item => item.value > 0);

  const deptStats = logs.reduce((acc, log) => {
    if (!acc[log.department]) {
      acc[log.department] = { name: log.department, Present: 0, Late: 0, Absent: 0 };
    }
    if (log.status === 'Present') acc[log.department].Present += 1;
    else if (log.status === 'Late') acc[log.department].Late += 1;
    else if (log.status === 'Absent') acc[log.department].Absent += 1;
    return acc;
  }, {});

  const barData = Object.values(deptStats);

  const handlePrintPDF = () => {
    addActivity("Generated system analytics PDF printout", "info");
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category,Count,Percentage\n";
    
    const total = logs.length;
    pieData.forEach(item => {
      const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
      csvContent += `${item.name},${item.value},${pct}%\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aura_monthly_analytics_report_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addActivity("Exported report distribution data to CSV", "info");
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none print:p-8 print:bg-white print:space-y-6">
      
      {/* Title */}
      <div className="flex items-center justify-between print:border-b print:pb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('attAnalytics')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('attAnalyticsSub')}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 print:hidden">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-white border border-slate-200 text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
          >
            <option value="2026-06">{language === 'en' ? 'June 2026' : 'Juni 2026'}</option>
            <option value="2026-07">{language === 'en' ? 'July 2026' : 'Juli 2026'}</option>
          </select>

          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>{t('exportPdf')}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
          >
            <FileDown className="w-4 h-4" />
            <span>{t('exportCsv')}</span>
          </button>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pie Chart */}
        <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-indigo-500" />
                <span>{t('statusShare')}</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">{t('statusShareSub')}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="space-y-3 w-full max-w-[160px]">
              {pieData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span>{item.name}</span>
                  </div>
                  <span className="text-slate-800 font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              <span>{t('deptContrast')}</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">{t('deptContrastSub')}</p>
          </div>

          <div className="h-56 w-full mt-4">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={12} margin={{ left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} fontWeight={600} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={9} fontWeight={600} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px', fontWeight: 600 }} />
                  <Bar dataKey="Present" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Late" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Absent" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                No comparative department logs today
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Analytics statistics summary */}
      <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-800 mb-4">{t('statsTable')}</h3>
        <table className="w-full text-left text-xs font-semibold">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="pb-3">{t('deptCol')}</th>
              <th className="pb-3">{t('enrolledHeadcount')}</th>
              <th className="pb-3">{t('avgScans')}</th>
              <th className="pb-3 text-right">{t('accuracyTarget')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <tr className="hover:bg-slate-50/50">
              <td className="py-3 text-slate-800">Engineering</td>
              <td className="py-3 text-slate-600">3 employees</td>
              <td className="py-3 text-slate-600">2.1 daily scans</td>
              <td className="py-3 text-right text-emerald-600">99.2% (Perfect)</td>
            </tr>
            <tr className="hover:bg-slate-50/50">
              <td className="py-3 text-slate-800">Human Resources</td>
              <td className="py-3 text-slate-600">1 employee</td>
              <td className="py-3 text-slate-600">1.0 daily scans</td>
              <td className="py-3 text-right text-emerald-600">99.8% (Perfect)</td>
            </tr>
            <tr className="hover:bg-slate-50/50">
              <td className="py-3 text-slate-800">Design</td>
              <td className="py-3 text-slate-600">1 employee</td>
              <td className="py-3 text-slate-600">1.0 daily scans</td>
              <td className="py-3 text-right text-emerald-600">99.5% (Perfect)</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  );
}
