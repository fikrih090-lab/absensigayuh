import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Check, X } from 'lucide-react';
import { getLeaves, saveLeaves, getEmployees, addActivity } from '../data/mockData';

export default function Leave({ t, language }) {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    type: 'Annual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    setLeaves(getLeaves());
    setEmployees(getEmployees().filter(e => e.status === 'Active'));
  }, []);

  const updateLeavesList = (newList) => {
    setLeaves(newList);
    saveLeaves(newList);
  };

  const handleApprove = (id) => {
    const target = leaves.find(l => l.id === id);
    const updated = leaves.map(l => {
      if (l.id === id) return { ...l, status: 'Approved' };
      return l;
    });
    updateLeavesList(updated);
    if (target) {
      addActivity(`Approved leave request for ${target.name}`, "success");
    }
  };

  const handleReject = (id) => {
    const target = leaves.find(l => l.id === id);
    const updated = leaves.map(l => {
      if (l.id === id) return { ...l, status: 'Rejected' };
      return l;
    });
    updateLeavesList(updated);
    if (target) {
      addActivity(`Rejected leave request for ${target.name}`, "warning");
    }
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === formData.employeeId);
    if (!emp) return;

    const newRequest = {
      id: `LV-${Date.now()}`,
      employeeId: emp.id,
      name: emp.name,
      department: emp.department,
      type: formData.type,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: 'Pending'
    };

    updateLeavesList([newRequest, ...leaves]);
    addActivity(`New leave application submitted by ${emp.name}`, "info");
    setShowApplyModal(false);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700';
      default:
        return 'bg-amber-50 text-amber-700';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('leaveTitle')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('leaveSub')}</p>
        </div>
        <button
          onClick={() => {
            if (employees.length > 0) {
              setFormData(prev => ({ ...prev, employeeId: employees[0].id }));
            }
            setShowApplyModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
        >
          <Plus className="w-4 h-4" />
          <span>{t('applyLeaveBtn')}</span>
        </button>
      </div>

      {/* Main Leave requests list */}
      <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider bg-slate-50/50">
                <th className="px-6 py-4">{language === 'en' ? 'Employee' : 'Karyawan'}</th>
                <th className="px-6 py-4">{t('leaveType')}</th>
                <th className="px-6 py-4">{t('datesSchedule')}</th>
                <th className="px-6 py-4">{t('reasonDetails')}</th>
                <th className="px-6 py-4">{t('statusCol')}</th>
                <th className="px-6 py-4 text-right">{t('approveActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaves.length > 0 ? (
                leaves.map((leave) => {
                  const emp = employees.find(e => e.id === leave.employeeId) || {};
                  return (
                    <tr key={leave.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800 text-sm">{leave.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{leave.employeeId}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-[10px] font-bold text-primary rounded-md">
                          {leave.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold flex items-center gap-1.5 py-6">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{leave.startDate} to {leave.endDate}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${getStatusBadge(leave.status)}`}>
                          {leave.status === 'Pending' ? t('pending') : leave.status === 'Approved' ? t('approved') : t('rejected')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {leave.status === 'Pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleApprove(leave.id)}
                              title={t('approved')}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleReject(leave.id)}
                              title={t('rejected')}
                              className="p-1 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">{t('closed')}</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h5 className="text-sm font-bold text-slate-700">No leave requests found</h5>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <form 
            onSubmit={handleApplySubmit} 
            className="bg-white border border-[#E5E7EB] shadow-2xl rounded-premium max-w-md w-full overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">{t('applyLeaveTitle')}</h3>
              <button 
                type="button" 
                onClick={() => setShowApplyModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{language === 'en' ? 'Employee Profile' : 'Profil Karyawan'}</label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                >
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('leaveType')}</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                >
                  <option value="Annual Leave">{language === 'en' ? 'Annual Leave' : 'Cuti Tahunan'}</option>
                  <option value="Sick Leave">{language === 'en' ? 'Sick Leave' : 'Cuti Sakit'}</option>
                  <option value="Maternity Leave">{language === 'en' ? 'Maternity Leave' : 'Cuti Melahirkan'}</option>
                  <option value="Unpaid Leave">{language === 'en' ? 'Unpaid Leave' : 'Cuti Di Luar Tanggungan'}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('startDate')}</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('endDate')}</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('reasonDesc')}</label>
                <textarea
                  required
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none min-h-[80px]"
                ></textarea>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-150"
              >
                {t('submit')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
