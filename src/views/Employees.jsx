import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Filter, 
  UserPlus, 
  FileDown, 
  FileUp, 
  Edit3, 
  Trash2, 
  Camera, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Plus
} from 'lucide-react';
import { getEmployees, saveEmployees, getAttendance, addActivity, getDepartments } from '../data/mockData';
import EmployeeDetailModal from './EmployeeDetailModal';

export default function Employees({ selectedEmployee, setSelectedEmployee, t, language }) {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [departments, setDepartments] = useState([]); // Loaded dynamically
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Add/Edit Modal
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null); // null for Add mode
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    role: '',
    status: 'Active',
    phone: '',
    birthday: '',
    faceRegistered: false,
    photo: ''
  });

  // Face scanner simulation state
  const [showFaceRegModal, setShowFaceRegModal] = useState(false);
  const [faceRegProgress, setFaceRegProgress] = useState(0);
  const [faceRegStatus, setFaceRegStatus] = useState('ready'); // ready, scanning, done
  const [targetRegEmployee, setTargetRegEmployee] = useState(null);
  const regTimerRef = useRef(null);

  // Detail Modal
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    setEmployees(getEmployees());
    setAttendance(getAttendance());
    
    // Load departments dynamically from local storage data registry
    const loadedDepts = getDepartments();
    setDepartments(loadedDepts);
    
    if (selectedEmployee) {
      setShowDetailModal(true);
    }
  }, [selectedEmployee]);

  // Sync data to state & localStorage
  const updateEmployeesList = (newList) => {
    setEmployees(newList);
    saveEmployees(newList);
    window.dispatchEvent(new Event('aura_employees_update'));
  };

  const getAttendancePercentage = (empId) => {
    const logs = attendance.filter(log => log.employeeId === empId);
    if (logs.length === 0) {
      const hashes = empId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return 92 + (hashes % 8);
    }
    const presents = logs.filter(log => log.status === 'Present' || log.status === 'Late').length;
    return Math.round((presents / logs.length) * 100);
  };

  // Filters & Search
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(search.toLowerCase()) || 
                          emp.id.toLowerCase().includes(search.toLowerCase()) ||
                          emp.email.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter ? emp.department === deptFilter : true;
    const matchesStatus = statusFilter ? emp.status === statusFilter : true;
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenAddModal = () => {
    setEditingEmployee(null);
    
    // Default to the first department in the list, or fall back to Engineering
    const defaultDept = departments.length > 0 ? departments[0].name : 'Engineering';
    
    setFormData({
      name: '',
      email: '',
      department: defaultDept,
      role: '',
      status: 'Active',
      phone: '',
      birthday: '07-01',
      faceRegistered: false,
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      name: emp.name,
      email: emp.email,
      department: emp.department,
      role: emp.role,
      status: emp.status,
      phone: emp.phone || '',
      birthday: emp.birthday || '07-01',
      faceRegistered: emp.faceRegistered,
      photo: emp.photo
    });
    setShowAddEditModal(true);
  };

  const handleDeleteEmployee = (id) => {
    const confirmMsg = language === 'en' ? "Are you sure you want to delete this employee?" : "Apakah Anda yakin ingin menghapus karyawan ini?";
    if (window.confirm(confirmMsg)) {
      const updated = employees.filter(emp => emp.id !== id);
      updateEmployeesList(updated);
      addActivity(`Deleted employee entry: ${id}`, "warning");
    }
  };

  const handleSaveFormData = (e) => {
    e.preventDefault();
    if (editingEmployee) {
      // Edit mode
      const updated = employees.map(emp => {
        if (emp.id === editingEmployee.id) {
          return {
            ...emp,
            name: formData.name,
            email: formData.email,
            department: formData.department,
            role: formData.role,
            status: formData.status,
            phone: formData.phone,
            birthday: formData.birthday,
            faceRegistered: formData.faceRegistered,
            photo: formData.photo
          };
        }
        return emp;
      });
      updateEmployeesList(updated);
      addActivity(`Updated profile: ${formData.name} (${editingEmployee.id})`, "info");
    } else {
      // Add mode
      const newId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
      const newEmp = {
        id: newId,
        name: formData.name,
        email: formData.email,
        department: formData.department,
        role: formData.role,
        status: formData.status,
        phone: formData.phone,
        birthday: formData.birthday,
        faceRegistered: formData.faceRegistered,
        photo: formData.photo || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
        joinDate: new Date().toISOString().split('T')[0]
      };
      updateEmployeesList([newEmp, ...employees]);
      addActivity(`Registered new employee: ${formData.name} (${newId})`, "success");
    }
    setShowAddEditModal(false);
  };

  const handleLaunchFaceReg = (emp) => {
    setTargetRegEmployee(emp);
    setFaceRegStatus('ready');
    setFaceRegProgress(0);
    setShowFaceRegModal(true);
  };

  const handleStartFaceReg = () => {
    setFaceRegStatus('scanning');
    setFaceRegProgress(0);

    if (regTimerRef.current) clearInterval(regTimerRef.current);

    regTimerRef.current = setInterval(() => {
      setFaceRegProgress(prev => {
        if (prev >= 100) {
          clearInterval(regTimerRef.current);
          setFaceRegStatus('done');
          
          if (targetRegEmployee) {
            const updated = employees.map(emp => {
              if (emp.id === targetRegEmployee.id) {
                return { ...emp, faceRegistered: true };
              }
              return emp;
            });
            updateEmployeesList(updated);
            addActivity(`Biometric face registered: ${targetRegEmployee.name}`, "success");
          }
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  // CSV Exports
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Name,Email,Department,Role,Status,Phone,JoinDate,FaceRegistered\n";
    
    employees.forEach(emp => {
      const row = [
        emp.id,
        `"${emp.name}"`,
        emp.email,
        emp.department,
        `"${emp.role}"`,
        emp.status,
        emp.phone || 'N/A',
        emp.joinDate || 'N/A',
        emp.faceRegistered ? 'YES' : 'NO'
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aura_employee_registry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addActivity("Exported employee database to CSV", "info");
  };

  const handleImportCSV = () => {
    const simulatedImports = [
      {
        id: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
        name: "Clara Oswald",
        email: "clara.o@aurahr.ai",
        department: "Marketing",
        role: "Content Creator",
        status: "Active",
        birthday: "11-23",
        faceRegistered: false,
        photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
        joinDate: "2026-06-29",
        phone: "+1 (555) 901-2345"
      },
      {
        id: `EMP-${String(employees.length + 2).padStart(3, '0')}`,
        name: "Bruce Wayne",
        email: "bruce.w@aurahr.ai",
        department: "Security",
        role: "Chief Safety Officer",
        status: "Active",
        birthday: "02-19",
        faceRegistered: true,
        photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        joinDate: "2026-06-29",
        phone: "+1 (555) 012-3456"
      }
    ];

    const updated = [...simulatedImports, ...employees];
    updateEmployeesList(updated);
    addActivity("Imported 2 employees from Excel/CSV catalog", "success");
    alert(language === 'en' ? "Successfully imported 2 new employee cards: Clara Oswald and Bruce Wayne." : "Berhasil mengimpor 2 kartu karyawan baru: Clara Oswald dan Bruce Wayne.");
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedEmployee(null);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-[1440px] mx-auto pb-24 select-none relative min-h-screen">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('empTitle')}</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">{t('empSub')}</p>
        </div>
        
        {/* Call to actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={handleImportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors shadow-sm"
          >
            <FileUp className="w-4 h-4 text-slate-400" />
            <span>{t('importExcel')}</span>
          </button>
          
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors shadow-sm"
          >
            <FileDown className="w-4 h-4 text-slate-400" />
            <span>{t('exportExcel')}</span>
          </button>

          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('addEmployee')}</span>
          </button>
        </div>
      </div>

      {/* Search & Filter bar */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center gap-4 justify-between">
        
        {/* Search */}
        <div className="flex-1 max-w-md relative group">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          </span>
          <input
            type="text"
            placeholder={t('searchEmployeePlaceholder')}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all duration-200"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={deptFilter}
              onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-slate-200 text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50"
            >
              <option value="">{t('allDepts')}</option>
              {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-slate-200 text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:border-indigo-300"
          >
            <option value="">{t('allStatuses')}</option>
            <option value="Active">{t('active')}</option>
            <option value="Inactive">{t('inactive')}</option>
          </select>
        </div>
      </div>

      {/* Main modern data table */}
      <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider bg-slate-50/50">
                <th className="px-6 py-4">{t('empAvatarCol')}</th>
                <th className="px-6 py-4">{t('empNameCol')}</th>
                <th className="px-6 py-4">{t('deptCol')}</th>
                <th className="px-6 py-4">{t('phoneCol')}</th>
                <th className="px-6 py-4">{t('attPctCol')}</th>
                <th className="px-6 py-4">{t('statusCol')}</th>
                <th className="px-6 py-4 text-right">{t('actionsCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedEmployees.length > 0 ? (
                paginatedEmployees.map((emp) => {
                  const attendanceRate = getAttendancePercentage(emp.id);
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/30 transition-colors">
                      
                      {/* Employee Avatar */}
                      <td className="px-6 py-3.5">
                        <img 
                          src={emp.photo} 
                          alt={emp.name} 
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm cursor-pointer hover:opacity-90"
                          onClick={() => { setSelectedEmployee(emp); setShowDetailModal(true); }}
                        />
                      </td>

                      {/* Employee Name */}
                      <td className="px-6 py-3.5">
                        <div>
                          <p 
                            className="font-bold text-slate-800 text-sm cursor-pointer hover:text-primary transition-colors"
                            onClick={() => { setSelectedEmployee(emp); setShowDetailModal(true); }}
                          >
                            {emp.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{emp.id}</p>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="px-6 py-3.5">
                        <p className="text-slate-800 font-semibold">{emp.department}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{emp.role}</p>
                      </td>

                      {/* Phone */}
                      <td className="px-6 py-3.5 text-slate-600 font-semibold">
                        {emp.phone || 'N/A'}
                      </td>

                      {/* Attendance Percentage */}
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2 max-w-[140px]">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                attendanceRate >= 95 ? 'bg-emerald-500' : attendanceRate >= 85 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${attendanceRate}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-bold text-slate-700">{attendanceRate}%</span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-3.5">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-md ${
                          emp.status === 'Active' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {emp.status === 'Active' ? t('active') : t('inactive')}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleLaunchFaceReg(emp)}
                            title={t('faceReg')}
                            className={`p-1.5 rounded-lg border transition-all duration-150 flex items-center justify-center cursor-pointer ${
                              emp.faceRegistered 
                                ? 'text-emerald-600 bg-emerald-50/50 border-emerald-100 hover:bg-emerald-100' 
                                : 'text-indigo-600 bg-indigo-50/50 border-indigo-100 hover:bg-indigo-100'
                            }`}
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleOpenEditModal(emp)}
                            title={t('edit')}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-slate-100 rounded-lg transition-all duration-150"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            title={t('delete')}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-slate-100 rounded-lg transition-all duration-150"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Search className="w-6 h-6" />
                    </div>
                    <h5 className="text-sm font-bold text-slate-700">{t('noEmployees')}</h5>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredEmployees.length)} of {filteredEmployees.length} profiles
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-slate-700">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Add Employee Button (FAB) */}
      <button
        onClick={handleOpenAddModal}
        title={t('quickAddEmp')}
        className="fixed bottom-6 right-8 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 z-40 group cursor-pointer border border-indigo-500"
      >
        <Plus className="w-6 h-6 stroke-[3] transition-transform duration-200 group-hover:rotate-90" />
      </button>

      {/* Add / Edit Profile Modal */}
      {showAddEditModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <form 
            onSubmit={handleSaveFormData} 
            className="bg-white border border-[#E5E7EB] shadow-2xl rounded-premium max-w-lg w-full overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">
                {editingEmployee ? t('editProfile') : t('createCard')}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAddEditModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('fullName')}</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('emailAddr')}</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('phoneCol')}</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('deptCol')}</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-50 transition-all"
                  >
                    {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('jobTitle')}</label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. Frontend Engineer"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('statusCol')}</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-300"
                  >
                    <option value="Active">{t('active')}</option>
                    <option value="Inactive">{t('inactive')}</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('birthday')}</label>
                  <input
                    type="text"
                    value={formData.birthday}
                    placeholder="e.g. 07-02"
                    onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>
              </div>

              {/* Photo Input with Live Preview */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl border border-slate-100">
                <div className="w-14 h-14 rounded-full border border-slate-200 overflow-hidden shrink-0 bg-white flex items-center justify-center shadow-sm">
                  {formData.photo ? (
                    <img 
                      src={formData.photo} 
                      alt="Avatar Preview" 
                      className="w-full h-full object-cover animate-fade-in"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'; }}
                    />
                  ) : (
                    <UserPlus className="w-6 h-6 text-slate-300" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('photoUrl')}</label>
                  <input
                    type="text"
                    value={formData.photo}
                    placeholder="Paste portrait photo URL..."
                    onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all"
                  />
                </div>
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
                {t('save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Face Scanner modal */}
      {showFaceRegModal && targetRegEmployee && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[60] animate-fade-in p-4">
          <div className="bg-slate-900 border border-slate-800 shadow-2xl rounded-premium max-w-sm w-full overflow-hidden relative">
            
            <div className="aspect-square bg-slate-950 flex flex-col items-center justify-center relative p-6 border-b border-slate-800">
              <div className="relative w-44 h-44 rounded-full overflow-hidden border-2 border-indigo-500/50 flex items-center justify-center shadow-inner">
                <img 
                  src={targetRegEmployee.photo} 
                  alt={targetRegEmployee.name} 
                  className="w-full h-full object-cover grayscale"
                />
                
                <svg className="absolute inset-0 w-full h-full text-indigo-400" fill="none" viewBox="0 0 100 100">
                  {faceRegStatus === 'scanning' && (
                    <>
                      <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3"/>
                      <circle cx="50" cy="50" r="2" fill="currentColor"/>
                      <circle cx="38" cy="42" r="1.5" fill="currentColor" className="animate-ping" />
                      <circle cx="62" cy="42" r="1.5" fill="currentColor" className="animate-ping" />
                      <circle cx="50" cy="44" r="1" fill="currentColor" />
                      <circle cx="50" cy="62" r="1.5" fill="currentColor" />
                      <circle cx="34" cy="54" r="1" fill="currentColor" />
                      <circle cx="66" cy="54" r="1" fill="currentColor" />
                      <path d="M 38,42 L 50,44 L 62,42 L 66,54 L 50,62 L 34,54 Z" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 1" />
                      <path d="M 50,50 L 38,42 M 50,50 L 62,42 M 50,50 L 50,62" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1 1" />
                    </>
                  )}
                </svg>
              </div>

              <div className="absolute inset-x-6 bottom-6 text-center space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>{t('biometricMesh')}</span>
                  <span>{faceRegProgress}%</span>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-200"
                    style={{ width: `${faceRegProgress}%` }}
                  ></div>
                </div>
              </div>

              {faceRegStatus === 'scanning' && (
                <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-md shadow-indigo-500/50 animate-laser pointer-events-none"></div>
              )}

              {faceRegStatus === 'done' && (
                <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center flex-col gap-2.5 animate-fade-in text-center p-6">
                  <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center animate-check-bounce border-2 border-white shadow-md">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">{t('faceCredSynced')}</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-1">{t('biometricRecordedFor')} {targetRegEmployee.name}.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div className="text-center">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">{t('biometricEnrollment')}</h4>
                <p className="text-[10px] text-slate-500 mt-1">{t('enrollingPoints')}</p>
              </div>

              <div className="flex gap-3">
                {faceRegStatus === 'ready' && (
                  <button
                    type="button"
                    onClick={handleStartFaceReg}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    {t('startScan')}
                  </button>
                )}

                {faceRegStatus === 'scanning' && (
                  <button
                    type="button"
                    disabled
                    className="flex-1 py-2 bg-slate-800 text-slate-500 text-xs font-bold rounded-xl flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{t('mapping')}</span>
                  </button>
                )}

                {faceRegStatus === 'done' && (
                  <button
                    type="button"
                    onClick={() => setShowFaceRegModal(false)}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    {t('confirmComplete')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowFaceRegModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold rounded-xl transition-colors"
                >
                  {t('close')}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Detail card overlay modal */}
      {showDetailModal && (
        <EmployeeDetailModal 
          employee={selectedEmployee} 
          onClose={handleCloseDetailModal}
          t={t}
          language={language}
        />
      )}

    </div>
  );
}
