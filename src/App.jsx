import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Import views
import Dashboard from './views/Dashboard';
import Attendance from './views/Attendance';
import Employees from './views/Employees';
import Departments from './views/Departments';
import Reports from './views/Reports';
import Leave from './views/Leave';
import AICamera from './views/AICamera';
import ActivityLogs from './views/ActivityLogs';
import Settings from './views/Settings';

import { getLeaves } from './data/mockData';
import { translations } from './data/translations';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [language, setLanguage] = useState('en'); // 'en' or 'id'
  const [userRole, setUserRole] = useState('Admin'); // 'Admin' or 'Employee'
  
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem('aura_theme') || 'light');

  // Dynamic pending leaves counter for Sidebar badge
  const [pendingLeavesCount, setPendingLeavesCount] = useState(0);

  // Translation helper function
  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  useEffect(() => {
    const checkPendingLeaves = () => {
      const leaves = getLeaves();
      const pending = leaves.filter(l => l.status === 'Pending').length;
      setPendingLeavesCount(pending);
    };

    checkPendingLeaves();

    // Listen for leave submission updates
    window.addEventListener('aura_log_update', checkPendingLeaves);
    return () => {
      window.removeEventListener('aura_log_update', checkPendingLeaves);
    };
  }, []);

  // Enforce theme toggling class on HTML element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('aura_theme', theme);
  }, [theme]);

  // Enforce read-only access restriction rules
  useEffect(() => {
    if (userRole === 'Employee') {
      if (currentView !== 'camera' && currentView !== 'attendance') {
        setCurrentView('camera');
      }
    }
  }, [userRole, currentView]);

  // Main view router
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            setCurrentView={setCurrentView} 
            setSelectedEmployee={setSelectedEmployee} 
            t={t}
            language={language}
          />
        );
      case 'attendance':
        return <Attendance t={t} language={language} userRole={userRole} />;
      case 'employees':
        return (
          <Employees 
            selectedEmployee={selectedEmployee} 
            setSelectedEmployee={setSelectedEmployee} 
            t={t}
            language={language}
          />
        );
      case 'departments':
        return <Departments t={t} language={language} />;
      case 'reports':
        return <Reports t={t} language={language} />;
      case 'leave':
        return <Leave t={t} language={language} />;
      case 'camera':
        return <AICamera setCurrentView={setCurrentView} t={t} language={language} />;
      case 'logs':
        return <ActivityLogs t={t} language={language} />;
      case 'settings':
        return <Settings t={t} language={language} />;
      default:
        return (
          <Dashboard 
            setCurrentView={setCurrentView} 
            setSelectedEmployee={setSelectedEmployee} 
            t={t}
            language={language}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden transition-colors duration-200">
      {/* Navigation Sidebar */}
      <Sidebar 
        currentView={currentView} 
        setCurrentView={(view) => {
          setCurrentView(view);
          setSelectedEmployee(null); // Reset drill-down focus on view changes
        }} 
        pendingLeavesCount={pendingLeavesCount}
        t={t}
        language={language}
        userRole={userRole}
      />

      {/* Main Work Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Glass Header */}
        <Header 
          onSearch={(val) => {
            setSearchQuery(val);
          }} 
          t={t}
          language={language}
          setLanguage={setLanguage}
          userRole={userRole}
          setUserRole={setUserRole}
          theme={theme}
          setTheme={setTheme}
        />

        {/* Content View Container */}
        <main className="flex-1 overflow-y-auto px-8 py-8">
          {renderView()}
        </main>
      </div>
    </div>
  );
}
