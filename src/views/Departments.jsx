import React, { useState, useEffect } from 'react';
import { FolderTree, Users, User, ArrowUpRight, TrendingUp, Plus, Edit3, Trash2, X, AlertCircle, ShieldAlert } from 'lucide-react';
import { getDepartments, saveDepartments, getEmployees, getAttendance, addActivity } from '../data/mockData';

export default function Departments({ t, language }) {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  
  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null); // null for Add mode
  const [formData, setFormData] = useState({
    name: '',
    manager: '',
    role: 'Admin' // Default role
  });

  // View Team Drawer/Modal State
  const [selectedDeptForTeam, setSelectedDeptForTeam] = useState(null);

  useEffect(() => {
    setDepartments(getDepartments());
    setEmployees(getEmployees());
    setAttendance(getAttendance());
  }, []);

  const updateDeptsList = (newList) => {
    setDepartments(newList);
    saveDepartments(newList);
    window.dispatchEvent(new Event('aura_departments_update'));
  };

  const handleOpenAddModal = () => {
    setEditingDept(null);
    setFormData({
      name: '',
      manager: '',
      role: 'Admin'
    });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      manager: dept.manager,
      role: dept.role || 'Admin'
    });
    setShowAddEditModal(true);
  };

  const handleDeleteDept = (id) => {
    const confirmMsg = language === 'en' ? "Are you sure you want to delete this department?" : "Apakah Anda yakin ingin menghapus departemen ini?";
    if (window.confirm(confirmMsg)) {
      const updated = departments.filter(d => d.id !== id);
      updateDeptsList(updated);
      addActivity(`Deleted department registry: ${id}`, "warning");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDept) {
      // Edit
      const updated = departments.map(d => {
        if (d.id === editingDept.id) {
          return {
            ...d,
            name: formData.name,
            manager: formData.manager,
            role: formData.role
          };
        }
        return d;
      });
      updateDeptsList(updated);
      addActivity(`Updated department details: ${formData.name}`, "info");
    } else {
      // Add
      const newId = `DEP-${departments.length + 1}`;
      const newDept = {
        id: newId,
        name: formData.name,
        manager: formData.manager,
        role: formData.role,
        count: 0,
        attendanceRate: 100.0
      };
      updateDeptsList([newDept, ...departments]);
      addActivity(`Created department card: ${formData.name} (${newId})`, "success");
    }
    setShowAddEditModal(false);
  };

  // Get active team members in selected department
  const getTeamMembers = (deptName) => {
    return employees.filter(emp => emp.department === deptName && emp.status === 'Active');
  };

  // Calculate Attendance Percentage dynamically
  const getEmployeeAttendancePercentage = (empId) => {
    const logs = attendance.filter(log => log.employeeId === empId);
    if (logs.length === 0) {
      const hashes = empId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return 92 + (hashes % 8);
    }
    const presents = logs.filter(log => log.status === 'Present' || log.status === 'Late').length;
    return Math.round((presents / logs.length) * 100);
  };

  // Calculate department stats dynamically
  const calculateDeptStats = (deptName) => {
    const activeTeam = getTeamMembers(deptName);
    const count = activeTeam.length;

    const deptLogs = attendance.filter(log => log.department === deptName);
    let rate = 95.0; // baseline default
    
    if (deptLogs.length > 0) {
      const positiveLogs = deptLogs.filter(log => log.status === 'Present' || log.status === 'Late').length;
      rate = Math.round((positiveLogs / deptLogs.length) * 100);
    } else if (count > 0) {
      const totalRates = activeTeam.reduce((acc, emp) => {
        return acc + getEmployeeAttendancePercentage(emp.id);
      }, 0);
      rate = Math.round(totalRates / count);
    } else {
      rate = 0;
    }

    return { count, rate };
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Write':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Read':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-250';
    }
  };

  const getTranslatedRole = (role) => {
    switch (role) {
      case 'Admin':
        return t('roleAdmin');
      case 'Write':
        return t('roleWrite');
      case 'Read':
        return t('roleRead');
      default:
        return role;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-12 select-none">
      
      {/* Title & Add Action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('deptTitle')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('deptSub')}</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150 animate-fade-in cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addDept')}</span>
        </button>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const { count: displayCount, rate: displayRate } = calculateDeptStats(dept.name);
          const deptRole = dept.role || 'Admin';

          return (
            <div key={dept.id} className="premium-card p-6 flex flex-col justify-between space-y-6 relative group">
              
              {/* Top Row with Actions */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-primary flex items-center justify-center shadow-sm">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{dept.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{dept.id}</span>
                  </div>
                </div>
                
                {/* Actions overlay */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={() => handleOpenEditModal(dept)}
                    title={t('edit')}
                    className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteDept(dept.id)}
                    title={t('delete')}
                    className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Statistics & Access Role badge */}
              <div className="space-y-4">
                {/* Statistics block */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="text-[8px] uppercase font-bold text-slate-400 block">{t('headCount')}</span>
                      <span className="text-xs font-bold text-slate-700">{displayCount} {t('members')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    <div>
                      <span className="text-[8px] uppercase font-bold text-slate-400 block">{t('attendanceRate')}</span>
                      <span className="text-xs font-bold text-slate-700">{displayRate}%</span>
                    </div>
                  </div>
                </div>

                {/* Role Badge section */}
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">{t('accessRole')}:</span>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-md border flex items-center gap-1 ${getRoleBadgeClass(deptRole)}`}>
                    <ShieldAlert className="w-3 h-3 stroke-[2.5]" />
                    <span>{getTranslatedRole(deptRole)}</span>
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium">
                <div className="flex items-center gap-2 text-slate-600">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t('manager')}: <strong className="text-slate-700 font-bold">{dept.manager}</strong></span>
                </div>
                <button 
                  onClick={() => setSelectedDeptForTeam(dept)}
                  className="text-primary hover:underline flex items-center gap-0.5 text-[10px] font-bold cursor-pointer"
                >
                  <span>{t('viewTeam')}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* View Team Modal / Drawer */}
      {selectedDeptForTeam && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white border border-[#E5E7EB] shadow-2xl rounded-premium max-w-xl w-full overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Users className="w-4.5 h-4.5 text-primary" />
                  <span>{language === 'en' ? `Team Members — ${selectedDeptForTeam.name}` : `Anggota Tim — ${selectedDeptForTeam.name}`}</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {language === 'en' ? `Led by Manager: ${selectedDeptForTeam.manager}` : `Dipimpin oleh Manajer: ${selectedDeptForTeam.manager}`}
                </p>
              </div>
              <button 
                onClick={() => setSelectedDeptForTeam(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Members List */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {getTeamMembers(selectedDeptForTeam.name).length > 0 ? (
                getTeamMembers(selectedDeptForTeam.name).map((emp) => {
                  const attendanceRate = getEmployeeAttendancePercentage(emp.id);
                  return (
                    <div key={emp.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl hover:border-slate-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <img 
                          src={emp.photo} 
                          alt={emp.name} 
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{emp.name}</h4>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">{emp.role}</p>
                          <span className="text-[8px] font-mono text-slate-400 bg-slate-200/50 px-1 py-0.5 rounded mt-1 inline-block">{emp.id}</span>
                        </div>
                      </div>

                      <div className="text-right space-y-2">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md ${
                          emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {emp.status === 'Active' ? t('active') : t('inactive')}
                        </span>
                        
                        <div className="flex items-center gap-1.5 justify-end">
                          <span className="text-[9px] font-bold text-slate-400 uppercase">{t('attendance')}:</span>
                          <span className="text-xs font-bold text-slate-800">{attendanceRate}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-350">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700">
                      {language === 'en' ? 'No team members registered' : 'Belum ada anggota tim terdaftar'}
                    </h5>
                    <p className="text-[10px] text-slate-400 leading-normal max-w-xs mx-auto mt-1">
                      {language === 'en' 
                        ? 'Enrolled employees with this department tag will automatically be listed here.' 
                        : 'Karyawan yang didaftarkan dengan departemen ini akan otomatis muncul di sini.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedDeptForTeam(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
              >
                {t('close')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Add / Edit Department Modal Dialog */}
      {showAddEditModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <form 
            onSubmit={handleSubmit} 
            className="bg-white border border-[#E5E7EB] shadow-2xl rounded-premium max-w-sm w-full overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">
                {editingDept ? t('editDept') : t('createDeptCard')}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAddEditModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('deptName')}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('managerName')}</label>
                <input
                  type="text"
                  required
                  value={formData.manager}
                  onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('accessRole')}</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
                >
                  <option value="Admin">{t('roleAdmin')}</option>
                  <option value="Write">{t('roleWrite')}</option>
                  <option value="Read">{t('roleRead')}</option>
                </select>
              </div>

              <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-2xl text-[10px] font-mono text-slate-400 text-left leading-relaxed space-y-1">
                <span className="font-bold uppercase text-slate-500 block">Biometric Rules:</span>
                <p>
                  {language === 'en' 
                    ? '* Headcount and attendance rates are dynamically calculated based on employee logs and registrations.' 
                    : '* Jumlah anggota dan tingkat kehadiran dihitung secara dinamis dari database dan log kehadiran karyawan.'}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddEditModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-150"
              >
                {t('saveDept')}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
