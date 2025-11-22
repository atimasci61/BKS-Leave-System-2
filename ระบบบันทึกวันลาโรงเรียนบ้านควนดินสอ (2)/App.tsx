
import React, { useState, useEffect, useRef } from 'react';
import LeaveRequestForm from './components/LeaveRequestForm';
import PersonnelDatabase from './components/PersonnelDatabase';
import LeaveStatistics from './components/LeaveStatistics';
import CalendarPlusIcon from './components/icons/CalendarPlusIcon';
import UsersIcon from './components/icons/UsersIcon';
import ChartBarIcon from './components/icons/ChartBarIcon';
import { LeaveRequest, LeaveStatus, Personnel, Holiday } from './types';
import { api } from './services/api';

type Tab = 'form' | 'database' | 'stats';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('form');
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);

  // Initialize state as empty arrays initially
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [customHolidays, setCustomHolidays] = useState<Holiday[]>([]);

  // Refs to track if initial load is done to prevent saving empty data over existing data
  const isLoaded = useRef(false);

  // Load data from Google Sheets on Mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const data = await api.loadAllData();
      
      if (data) {
        setPersonnel(data.personnel);
        setLeaveRequests(data.leaveRequests);
        setCustomHolidays(data.customHolidays);
        isLoaded.current = true;
      } else {
        // Fallback to localStorage if API fails or not configured (for demo purposes/transition)
        const savedPersonnel = localStorage.getItem('school_personnel_data');
        const savedLeaves = localStorage.getItem('school_leave_requests_data');
        const savedHolidays = localStorage.getItem('school_custom_holidays_data');
        
        if (savedPersonnel) setPersonnel(JSON.parse(savedPersonnel));
        if (savedLeaves) setLeaveRequests(JSON.parse(savedLeaves));
        if (savedHolidays) setCustomHolidays(JSON.parse(savedHolidays));
        
        // Check if it was null because of configuration
        // This is a simple check, in reality, we'd check the specific return value
        // But for now, if loadAllData returns null, we assume it might not be configured or failed.
        // We allow the app to run with localStorage data but we might warn.
        if (!localStorage.getItem('school_personnel_data')) {
             // If absolutely no data anywhere, just mark as loaded so we can start adding
        }
        isLoaded.current = true;
        
        // Only show config warning if we suspect URL isn't set
        // checking imports is hard dynamically, so we rely on the service log.
      }
      setIsLoading(false);
    };

    fetchData();
  }, []);

  // Save changes to Google Sheets (Debounced or on change)
  // Using direct effects for simplicity, but guarded by isLoaded
  useEffect(() => {
    if (isLoaded.current) {
      api.savePersonnel(personnel);
      // Also backup to local storage for safety
      localStorage.setItem('school_personnel_data', JSON.stringify(personnel));
    }
  }, [personnel]);

  useEffect(() => {
    if (isLoaded.current) {
      api.saveLeaveRequests(leaveRequests);
      localStorage.setItem('school_leave_requests_data', JSON.stringify(leaveRequests));
    }
  }, [leaveRequests]);

  useEffect(() => {
    if (isLoaded.current) {
      api.saveHolidays(customHolidays);
      localStorage.setItem('school_custom_holidays_data', JSON.stringify(customHolidays));
    }
  }, [customHolidays]);

  const handleAddLeaveRequest = (newRequestData: Omit<LeaveRequest, 'id' | 'status'>) => {
    const newRequest: LeaveRequest = {
      ...newRequestData,
      id: Date.now(),
      status: LeaveStatus.APPROVED, // Default status
    };
    setLeaveRequests(prevRequests => [...prevRequests, newRequest]);
  };

  const handleDeleteLeaveRequest = (id: number) => {
    setLeaveRequests(prevRequests => prevRequests.filter(req => req.id !== id));
  };

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600 mb-4"></div>
                <p>กำลังเชื่อมต่อฐานข้อมูล Google Sheets...</p>
            </div>
        );
    }

    switch (activeTab) {
      case 'form':
        return (
          <LeaveRequestForm 
            personnel={personnel} 
            addLeaveRequest={handleAddLeaveRequest}
            customHolidays={customHolidays}
            setCustomHolidays={setCustomHolidays}
          />
        );
      case 'database':
        return <PersonnelDatabase personnel={personnel} setPersonnel={setPersonnel} />;
      case 'stats':
        return (
          <LeaveStatistics 
            personnel={personnel} 
            leaveRequests={leaveRequests} 
            customHolidays={customHolidays}
            onDeleteLeaveRequest={handleDeleteLeaveRequest}
          />
        );
      default:
        return (
          <LeaveRequestForm 
            personnel={personnel} 
            addLeaveRequest={handleAddLeaveRequest}
            customHolidays={customHolidays}
            setCustomHolidays={setCustomHolidays}
          />
        );
    }
  };

  const TabButton: React.FC<{
    tabName: Tab;
    label: string;
    icon: React.ReactNode;
  }> = ({ tabName, label, icon }) => {
    const isActive = activeTab === tabName;
    const baseClasses =
      'flex flex-col sm:flex-row items-center justify-center gap-2 px-6 py-3 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500';
    const activeClasses = 'bg-sky-600 text-white shadow-md';
    const inactiveClasses =
      'text-slate-600 bg-white hover:bg-sky-100 hover:text-sky-700 shadow-sm border border-gray-200';

    return (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
      >
        {icon}
        <span className="text-sm sm:text-base font-semibold">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-800 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-5xl mb-8 flex flex-col items-center text-center">
        <img 
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9Vj5WFfBqCziVT4idejlbBFAHOSp9uUyLJA&s" 
          alt="ตราโรงเรียนบ้านควนดินสอ"
          className="w-24 h-24 mb-4"
        />
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
          ระบบบันทึกวันลาของข้าราชการครูและบุคลากรทางการศึกษา
        </h1>
        <h2 className="text-lg md:text-xl text-slate-600 mt-2 px-2">
          โรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)
        </h2>
      </header>

      <nav className="w-full max-w-2xl mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
        <TabButton tabName="form" label="บันทึกการลา" icon={<CalendarPlusIcon />} />
        <TabButton tabName="database" label="บุคลากร" icon={<UsersIcon />} />
        <TabButton tabName="stats" label="สถิติ" icon={<ChartBarIcon />} />
      </nav>

      <main className="w-full max-w-5xl flex-grow">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
