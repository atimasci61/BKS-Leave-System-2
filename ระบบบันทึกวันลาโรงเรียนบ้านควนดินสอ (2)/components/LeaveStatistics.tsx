
import React, { useState, useMemo, useEffect } from 'react';
import { LeaveType, Personnel, LeaveRequest, LeaveStatus, Holiday } from '../types';
import { publicHolidays } from '../data/holidays';
import PrinterIcon from './icons/PrinterIcon';
import FileWordIcon from './icons/FileWordIcon';
import TrashIcon from './icons/TrashIcon';

interface LeaveStatisticsProps {
  personnel: Personnel[];
  leaveRequests: LeaveRequest[];
  customHolidays: Holiday[];
  onDeleteLeaveRequest: (id: number) => void;
}

const LeaveStatistics: React.FC<LeaveStatisticsProps> = ({ personnel, leaveRequests, customHolidays, onDeleteLeaveRequest }) => {
  
  // Helper to get current Thai Fiscal Year
  const getCurrentFiscalYear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth(); // 0-11
    // Fiscal year starts Oct 1.
    const fiscalYearAD = month >= 9 ? year + 1 : year;
    return (fiscalYearAD + 543).toString();
  };

  // State for filter inputs
  const [filterType, setFilterType] = useState<'year' | 'month'>('year');
  const [selectedYear, setSelectedYear] = useState<string>(getCurrentFiscalYear()); 
  const [startMonth, setStartMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [endMonth, setEndMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  
  // State for active filters applied on search
  const [activeFilters, setActiveFilters] = useState({
    type: 'year',
    value: getCurrentFiscalYear()
  });
  
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printTarget, setPrintTarget] = useState<'stats' | 'calendar'>('stats');

  // State for Calendar
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [calendarSearchTerm, setCalendarSearchTerm] = useState('');

  // State for Report Configuration (Signatures)
  const [reporterName, setReporterName] = useState('');
  const [reporterPosition, setReporterPosition] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [supervisorPositionType, setSupervisorPositionType] = useState<'DIRECTOR' | 'ACTING'>('DIRECTOR');

  // State for Delete Modal
  const [leaveToDelete, setLeaveToDelete] = useState<LeaveRequest | null>(null);

  const handleSearch = () => {
    if (filterType === 'year') {
        setActiveFilters({ type: 'year', value: selectedYear });
    } else {
        setActiveFilters({ type: 'month', value: `${startMonth}:${endMonth}` });
    }
  };

  const getFilterDescription = () => {
    if (activeFilters.type === 'year') {
        return `ปีงบประมาณ พ.ศ. ${activeFilters.value}`;
    } else {
        const [start, end] = activeFilters.value.split(':');
        const formatDate = (d: string) => {
             if(!d) return '';
             const [y, m] = d.split('-');
             const date = new Date(parseInt(y), parseInt(m)-1);
             const thaiYear = date.getFullYear() + 543;
             const monthName = date.toLocaleString('th-TH', { month: 'long' });
             return `${monthName} พ.ศ. ${thaiYear}`;
        };
        return `ระหว่างเดือน${formatDate(start)} ถึง ${formatDate(end)}`;
    }
  };

  const getSupervisorPositionText = () => {
    if (supervisorPositionType === 'DIRECTOR') {
      return 'ผู้อำนวยการโรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)';
    } else {
      return 'รักษาการในตำแหน่งผู้อำนวยการโรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)';
    }
  };

  const generateReportHTML = (tableHTML: string, subtitle?: string) => {
    const filterDesc = subtitle || getFilterDescription();
    const supervisorPos = getSupervisorPositionText();
    const logoUrl = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9Vj5WFfBqCziVT4idejlbBFAHOSp9uUyLJA&s";

    return `
      <html>
      <head>
        <title>สรุปวันลา</title>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
            /* Use TH Sarabun New if available, else Sarabun */
            body { 
                font-family: 'TH Sarabun New', 'Sarabun', sans-serif; 
                padding: 20px; 
                color: #000; 
                font-size: 16pt; 
                line-height: 1.3;
            }
            .header { text-align: center; margin-bottom: 20px; }
            .logo { width: 80px; height: 80px; margin-bottom: 10px; }
            
            /* Header 18 Bold */
            h1, h2 { 
                font-size: 18pt; 
                margin: 0; 
                font-weight: bold; 
                line-height: 1.2;
            }
            
            /* Table content 16pt */
            table { 
                width: 100%; 
                border-collapse: collapse; 
                margin-top: 10px; 
                font-size: 16pt; 
            }
            th, td { 
                border: 1px solid #000; 
                padding: 4px; 
                text-align: center; 
                vertical-align: top;
            }
            th { 
                background-color: #f0f0f0; 
                font-weight: bold; 
                vertical-align: middle;
            }
            .text-left { text-align: left; }
            
            /* Footer 16pt */
            .footer { margin-top: 40px; display: table; width: 100%; font-size: 16pt; }
            .signature-block { display: table-cell; width: 50%; vertical-align: top; padding: 0 20px; text-align: center; }
            .signature-line { border-bottom: 1px dotted #000; width: 80%; margin: 30px auto 10px auto; height: 1px; }
            .name-line { margin-top: 5px; }
            .position-line { margin-top: 5px; }
            
            @media print {
                body { -webkit-print-color-adjust: exact; }
                button { display: none; }
                @page { 
                    margin: 1cm; 
                    size: landscape;
                }
            }
        </style>
      </head>
      <body>
        <div class="header">
            <img src="${logoUrl}" alt="Logo" class="logo" />
            <h1>สรุปวันลาของข้าราชการครูและบุคลากรทางการศึกษา</h1>
            <h2>โรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)</h2>
            <h2>${filterDesc}</h2>
        </div>

        ${tableHTML}

        <div class="footer">
            <div class="signature-block">
                <p style="margin: 0;">ลงชื่อผู้รายงาน</p>
                <div class="signature-line"></div>
                <div class="name-line">(${reporterName || '................................................'})</div>
                <div class="position-line">${reporterPosition || '................................................'}</div>
            </div>
            <div class="signature-block">
                <div style="margin-bottom: 5px;">
                    <span style="display: inline-block; width: 16px; height: 16px; border: 1px solid #000; margin-right: 8px; vertical-align: middle;"></span>
                    <span style="vertical-align: middle;">รับทราบ</span>
                </div>
                <div class="signature-line"></div>
                <div class="name-line">(${supervisorName || '................................................'})</div>
                <div class="position-line">${supervisorPos}</div>
            </div>
        </div>
      </body>
      </html>
    `;
  };

  const generateCalendarMatrixHTML = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Filter personnel based on calendarSearchTerm
    const displayedPersonnel = personnel.filter(p => 
        !calendarSearchTerm.trim() || p.name.toLowerCase().includes(calendarSearchTerm.toLowerCase())
    );

    let html = '<table style="width:100%; border-collapse: collapse; table-layout: fixed;">';
    
    // Header Row
    html += '<thead><tr>';
    html += '<th style="border:1px solid #000; padding:4px; text-align:left; width: 20%;">ชื่อ-สกุล</th>';
    for (let d = 1; d <= daysInMonth; d++) {
        html += `<th style="border:1px solid #000; padding:2px; text-align:center; font-size: 14pt;">${d}</th>`;
    }
    html += '</tr></thead>';
    
    // Body
    html += '<tbody>';
    displayedPersonnel.forEach(person => {
        html += '<tr>';
        html += `<td style="border:1px solid #000; padding:4px; text-align:left; white-space: nowrap; overflow: hidden; font-size: 16pt;">${person.name}</td>`;
        
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            
            // Check holidays
            const holidayName = allHolidaysMap.get(dateStr);
            const dateObj = new Date(year, month, d);
            const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
            
            // Check leave
            const leave = leaveRequests.find(req => 
                req.personnel.id === person.id && 
                dateStr >= req.startDate && 
                dateStr <= req.endDate
            );

            let cellStyle = 'border:1px solid #000; text-align:center; padding: 0; font-size: 14pt;';
            let content = '';
            
            if (leave) {
                const style = getLeaveColorStyle(leave.leaveType);
                cellStyle += `background-color: ${style.backgroundColor}; color: ${style.color}; font-weight: bold;`;
                content = getLeaveAbbreviation(leave.leaveType);
            } else if (holidayName) {
                 cellStyle += 'background-color: #d1d5db;'; // Gray for holidays
            } else if (isWeekend) {
                 cellStyle += 'background-color: #f3f4f6;'; // Lighter gray for weekend
            }

            html += `<td style="${cellStyle}">${content}</td>`;
        }
        html += '</tr>';
    });
    html += '</tbody></table>';
    
    // Add Legend
    html += `
        <div style="margin-top: 20px; font-size: 14pt;">
            <strong>หมายเหตุ:</strong> 
            ป = ลาป่วย, ก = ลากิจส่วนตัว, ค = ลาคลอด, พ = ลาพักผ่อน, ช = ลาช่วยเหลือภริยาฯ, อ = อื่น ๆ
        </div>
    `;
    
    return html;
  };

  const executePrint = () => {
    if (!reporterName || !supervisorName) {
        alert("กรุณากรอกชื่อผู้รายงานและชื่อผู้บังคับบัญชา");
        return;
    }

    let htmlContent = '';
    let subtitle = undefined;

    if (printTarget === 'calendar') {
        subtitle = `ปฏิทินการลา ประจำเดือน ${calendarDate.toLocaleString('th-TH', { month: 'long' })} พ.ศ. ${calendarDate.getFullYear() + 543}`;
        htmlContent = generateCalendarMatrixHTML();
    } else {
        const table = document.getElementById('statistics-table');
        if (!table) return;
        const tableClone = table.cloneNode(true) as HTMLElement;
        tableClone.style.minWidth = 'auto';
        tableClone.classList.remove('min-w-[960px]');
        htmlContent = tableClone.outerHTML;
    }

    const printWindow = window.open('', '', 'height=800,width=900');
    if (!printWindow) return;

    const html = generateReportHTML(htmlContent, subtitle);

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
    
    setIsPrintModalOpen(false);
  };

  const executeDownloadWord = () => {
    if (!reporterName || !supervisorName) {
        alert("กรุณากรอกชื่อผู้รายงานและชื่อผู้บังคับบัญชา");
        return;
    }

    let htmlContent = '';
    let subtitle = undefined;

    if (printTarget === 'calendar') {
        subtitle = `ปฏิทินการลา ประจำเดือน ${calendarDate.toLocaleString('th-TH', { month: 'long' })} พ.ศ. ${calendarDate.getFullYear() + 543}`;
        htmlContent = generateCalendarMatrixHTML();
    } else {
        const table = document.getElementById('statistics-table');
        if (!table) return;
        const tableClone = table.cloneNode(true) as HTMLElement;
        tableClone.style.minWidth = 'auto';
        tableClone.classList.remove('min-w-[960px]');
        htmlContent = tableClone.outerHTML;
    }

    const fullHtmlContent = generateReportHTML(htmlContent, subtitle);
    
    // Wrap in Word-specific XML namespaces for better compatibility
    const wordDocContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      ${fullHtmlContent}
      </html>
    `;

    const blob = new Blob(['\ufeff', wordDocContent], {
        type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `สรุปวันลา_${new Date().toISOString().slice(0,10)}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setIsPrintModalOpen(false);
  };

  // Run search on initial render
  useEffect(() => {
    handleSearch();
  }, []);

  // Memoize holiday map to fast lookup
  const allHolidaysMap = useMemo(() => {
    const holidayMap = new Map<string, string>();
    [...publicHolidays, ...customHolidays].forEach(h => {
        holidayMap.set(h.date, h.name);
    });
    return holidayMap;
  }, [customHolidays]);

  const calculateWorkingDays = (startDate: string, endDate: string): number => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) return 0;

    let count = 0;
    const current = new Date(start);

    while (current <= end) {
        const dayOfWeek = current.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        const year = current.getFullYear();
        const month = String(current.getMonth() + 1).padStart(2, '0');
        const day = String(current.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        if (!isWeekend && !allHolidaysMap.has(dateStr)) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }
    return count;
  };

  const filteredLeaveRequestsForStats = useMemo(() => {
    return leaveRequests.filter(req => {
        const leaveDate = new Date(req.startDate);
        
        if (activeFilters.type === 'year') {
            const fiscalYear = parseInt(activeFilters.value, 10);
            const startDate = new Date(fiscalYear - 544, 9, 1); // Oct 1 prev year
            const endDate = new Date(fiscalYear - 543, 8, 30, 23, 59, 59); // Sep 30 current year
            return leaveDate >= startDate && leaveDate <= endDate;
        }
        
        if (activeFilters.type === 'month') {
            const [startStr, endStr] = activeFilters.value.split(':');
            if (!startStr || !endStr) return true;

            const [startYear, startMonthVal] = startStr.split('-').map(Number);
            const [endYear, endMonthVal] = endStr.split('-').map(Number);

            const startDate = new Date(startYear, startMonthVal - 1, 1);
            const endDate = new Date(endYear, endMonthVal, 0, 23, 59, 59);

            return leaveDate >= startDate && leaveDate <= endDate;
        }
        return true;
    });
  }, [leaveRequests, activeFilters]);

  const aggregatedStats = useMemo(() => {
    return personnel.map(person => {
      const stats: { [key: string]: { times: number; days: number } } = {
          [LeaveType.SICK]: { times: 0, days: 0 },
          [LeaveType.PERSONAL]: { times: 0, days: 0 },
          [LeaveType.MATERNITY]: { times: 0, days: 0 },
          'OTHER': { times: 0, days: 0 },
      };

      const total = { times: 0, days: 0 };

      const personLeaves = filteredLeaveRequestsForStats.filter(req => req.personnel.id === person.id);

      personLeaves.forEach(leave => {
          const days = calculateWorkingDays(leave.startDate, leave.endDate);
          let category: string;

          switch (leave.leaveType) {
              case LeaveType.SICK: category = LeaveType.SICK; break;
              case LeaveType.PERSONAL: category = LeaveType.PERSONAL; break;
              case LeaveType.MATERNITY: category = LeaveType.MATERNITY; break;
              default: category = 'OTHER'; break;
          }
          
          if (stats[category]) {
            stats[category].times += 1;
            stats[category].days += days;

            total.times += 1;
            total.days += days;
          }
      });

      return { name: person.name, stats, total };
    });
  }, [personnel, filteredLeaveRequestsForStats, customHolidays]); 
  
  const filteredLeaveHistory = useMemo(() => {
    if (!searchTerm.trim()) {
      return leaveRequests;
    }
    return leaveRequests.filter(req =>
      req.personnel.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, leaveRequests]);

  // --- Calendar Logic ---
  const changeCalendarMonth = (offset: number) => {
    setCalendarDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };

  const getLeaveAbbreviation = (type: LeaveType) => {
    switch (type) {
      case LeaveType.SICK: return 'ป';
      case LeaveType.PERSONAL: return 'ก';
      case LeaveType.MATERNITY: return 'ค';
      case LeaveType.VACATION: return 'พ';
      case LeaveType.PATERNITY_ASSISTANCE: return 'ช';
      default: return 'อ';
    }
  };

  // Used for screen rendering (Tailwind)
  const getLeaveColorClass = (type: LeaveType) => {
      switch (type) {
      case LeaveType.SICK: return 'bg-red-100 text-red-700';
      case LeaveType.PERSONAL: return 'bg-blue-100 text-blue-700';
      case LeaveType.MATERNITY: return 'bg-purple-100 text-purple-700';
      case LeaveType.VACATION: return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Used for print/export rendering (Inline Styles)
  const getLeaveColorStyle = (type: LeaveType) => {
    switch (type) {
        case LeaveType.SICK: return { backgroundColor: '#fee2e2', color: '#b91c1c' };
        case LeaveType.PERSONAL: return { backgroundColor: '#dbeafe', color: '#1d4ed8' };
        case LeaveType.MATERNITY: return { backgroundColor: '#f3e8ff', color: '#7e22ce' };
        case LeaveType.VACATION: return { backgroundColor: '#dcfce7', color: '#15803d' };
        default: return { backgroundColor: '#f3f4f6', color: '#374151' };
    }
  };

  const renderMonthlyCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

    const weeks = [];
    let currentWeek = [];
    
    // Blank days for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
        currentWeek.push(
            <td key={`empty-${i}`} className="border border-slate-200 bg-slate-50 h-24 w-[14.28%] align-top"></td>
        );
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const currentDayDate = new Date(year, month, day);
      
      // Find leaves active on this day
      const activeLeaves = leaveRequests.filter(req => {
         const dateMatch = dateStr >= req.startDate && dateStr <= req.endDate;
         const nameMatch = !calendarSearchTerm.trim() || req.personnel.name.toLowerCase().includes(calendarSearchTerm.toLowerCase());
         return dateMatch && nameMatch;
      });

      const isToday = new Date().toDateString() === currentDayDate.toDateString();

      currentWeek.push(
        <td key={day} className={`border border-slate-200 h-24 w-[14.28%] align-top p-1 ${isToday ? 'bg-sky-50' : 'bg-white'}`}>
            <div className={`text-right text-sm font-semibold mb-1 ${isToday ? 'text-sky-600' : 'text-slate-700'}`}>
                {day}
            </div>
            <div className="space-y-1">
                {activeLeaves.map(req => (
                    <div 
                        key={req.id} 
                        className={`text-xs px-1 py-0.5 rounded flex justify-between items-center ${getLeaveColorClass(req.leaveType)}`} 
                        style={getLeaveColorStyle(req.leaveType)}
                        title={`${req.personnel.name} - ${req.leaveType}`}
                    >
                        <span className="truncate mr-1">{req.personnel.name}</span>
                        <span className="font-bold shrink-0">({getLeaveAbbreviation(req.leaveType)})</span>
                    </div>
                ))}
            </div>
        </td>
      );

      if (currentWeek.length === 7) {
          weeks.push(<tr key={`week-${weeks.length}`}>{currentWeek}</tr>);
          currentWeek = [];
      }
    }

    // Fill remaining days of the last week
    if (currentWeek.length > 0) {
        while (currentWeek.length < 7) {
            currentWeek.push(
                <td key={`empty-end-${currentWeek.length}`} className="border border-slate-200 bg-slate-50 h-24 w-[14.28%] align-top"></td>
            );
        }
        weeks.push(<tr key={`week-${weeks.length}`}>{currentWeek}</tr>);
    }

    return (
        <div className="w-full">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <div className="flex items-center gap-2">
                    <button onClick={() => changeCalendarMonth(-1)} className="p-2 rounded-lg hover:bg-gray-100 text-slate-600">&lt; เดือนก่อนหน้า</button>
                    <h4 className="text-xl font-bold text-slate-700 whitespace-nowrap">
                        {`${calendarDate.toLocaleString('th-TH', { month: 'long' })} พ.ศ. ${calendarDate.getFullYear() + 543}`}
                    </h4>
                    <button onClick={() => changeCalendarMonth(1)} className="p-2 rounded-lg hover:bg-gray-100 text-slate-600">เดือนถัดไป &gt;</button>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="ค้นหาชื่อ..."
                        value={calendarSearchTerm}
                        onChange={(e) => setCalendarSearchTerm(e.target.value)}
                        className="w-full md:w-48 p-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                    />
                    <button
                        onClick={() => {
                            setPrintTarget('calendar');
                            setIsPrintModalOpen(true);
                        }}
                        className="flex items-center gap-2 font-semibold px-4 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 whitespace-nowrap"
                    >
                        <PrinterIcon />
                        <span>พิมพ์/ส่งออก</span>
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table id="calendar-table" className="w-full border-collapse table-fixed">
                    <thead className="bg-slate-100">
                        <tr>
                            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
                                <th key={d} className="py-2 border border-slate-200 text-slate-600 w-[14.28%]">{d}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {weeks}
                    </tbody>
                </table>
            </div>
             <div className="mt-4 flex gap-4 text-sm text-slate-600 justify-center flex-wrap">
                <div className="flex items-center gap-1"><span className="inline-block w-4 h-4 bg-red-100 text-red-700 font-bold text-center leading-4 rounded text-xs" style={{backgroundColor: '#fee2e2', color: '#b91c1c'}}>ป</span> = ลาป่วย</div>
                <div className="flex items-center gap-1"><span className="inline-block w-4 h-4 bg-blue-100 text-blue-700 font-bold text-center leading-4 rounded text-xs" style={{backgroundColor: '#dbeafe', color: '#1d4ed8'}}>ก</span> = ลากิจส่วนตัว</div>
                <div className="flex items-center gap-1"><span className="inline-block w-4 h-4 bg-purple-100 text-purple-700 font-bold text-center leading-4 rounded text-xs" style={{backgroundColor: '#f3e8ff', color: '#7e22ce'}}>ค</span> = ลาคลอด</div>
                <div className="flex items-center gap-1"><span className="inline-block w-4 h-4 bg-green-100 text-green-700 font-bold text-center leading-4 rounded text-xs" style={{backgroundColor: '#dcfce7', color: '#15803d'}}>พ</span> = ลาพักผ่อน</div>
                <div className="flex items-center gap-1"><span className="inline-block w-4 h-4 bg-gray-100 text-gray-700 font-bold text-center leading-4 rounded text-xs" style={{backgroundColor: '#f3f4f6', color: '#374151'}}>อ</span> = อื่น ๆ</div>
            </div>
        </div>
    );
  };

  const leaveCategories = [
      { key: LeaveType.SICK, label: 'การลาป่วย' },
      { key: LeaveType.PERSONAL, label: 'การลากิจส่วนตัว' },
      { key: LeaveType.MATERNITY, label: 'การลาคลอด' },
      { key: 'OTHER', label: 'การลาอื่น ๆ' },
  ];
  
  const tdStyle = "p-3 text-sm text-gray-700 text-center";
  
  const currentFY = parseInt(getCurrentFiscalYear());
  const fiscalYears = [currentFY.toString(), (currentFY - 1).toString(), (currentFY - 2).toString()];
  
  const inputStyle = "w-full bg-white border border-gray-300 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500";
  const labelStyle = "block text-slate-600 text-sm font-bold mb-1";

  const handleConfirmDelete = () => {
      if (leaveToDelete) {
          onDeleteLeaveRequest(leaveToDelete.id);
          setLeaveToDelete(null);
      }
  };

  return (
    <div className="w-full p-6 sm:p-8 bg-white rounded-xl shadow-md space-y-12">
      <div>
        <h3 className="text-2xl font-bold mb-6 text-center text-slate-700">สถิติการลาของบุคลากร</h3>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-slate-50 p-4 rounded-lg mb-6 justify-between">
            <div className="flex flex-col sm:flex-row gap-4 items-center w-full">
                <div className="flex items-center gap-4">
                    <label className="font-semibold text-slate-700">แสดงผล:</label>
                    <select 
                        value={filterType} 
                        onChange={(e) => setFilterType(e.target.value as 'year' | 'month')}
                        className="p-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                    >
                        <option value="year">รายปีงบประมาณ พ.ศ.</option>
                        <option value="month">ช่วงเดือน</option>
                    </select>
                </div>
                {filterType === 'year' && (
                    <div className="flex items-center gap-2">
                        <label htmlFor="fiscalYear" className="font-semibold text-slate-700">ปีงบประมาณ พ.ศ.:</label>
                        <select 
                            id="fiscalYear"
                            value={selectedYear} 
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="p-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                        >
                        {fiscalYears.map(year => <option key={year} value={year}>พ.ศ. {year}</option>)}
                        </select>
                    </div>
                )}
                {filterType === 'month' && (
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                            <label htmlFor="startMonth" className="font-semibold text-slate-700">ตั้งแต่:</label>
                            <input 
                                type="month" 
                                id="startMonth"
                                value={startMonth}
                                onChange={(e) => setStartMonth(e.target.value)}
                                className="p-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label htmlFor="endMonth" className="font-semibold text-slate-700">ถึง:</label>
                            <input 
                                type="month" 
                                id="endMonth"
                                value={endMonth}
                                onChange={(e) => setEndMonth(e.target.value)}
                                className="p-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                            />
                        </div>
                    </div>
                )}
                <button
                    onClick={handleSearch}
                    className="font-semibold px-6 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                    ค้นหา
                </button>
            </div>
            
            <button
                onClick={() => {
                    setPrintTarget('stats');
                    setIsPrintModalOpen(true);
                }}
                className="flex items-center gap-2 font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 whitespace-nowrap"
            >
                <PrinterIcon />
                <span>พิมพ์/ส่งออก</span>
            </button>
        </div>

        <div className="overflow-x-auto">
          <table id="statistics-table" className="w-full min-w-[960px] border-collapse">
            <thead className="bg-slate-100">
              <tr>
                <th rowSpan={2} className="p-3 text-sm font-bold text-slate-800 align-middle text-center border border-slate-200 w-[20%]">
                  ชื่อ-สกุล
                </th>
                {leaveCategories.map(cat => (
                  <th key={cat.key} colSpan={2} className="p-3 text-sm font-bold text-slate-800 text-center border border-slate-200">
                    {cat.label}
                  </th>
                ))}
                <th colSpan={2} className="p-3 text-sm font-bold text-slate-800 text-center border border-slate-200 bg-slate-200">
                  รวม
                </th>
              </tr>
              <tr>
                {leaveCategories.map(cat => (
                    <React.Fragment key={`${cat.key}-sub`}>
                        <th className="p-2 text-sm font-semibold text-slate-600 text-center border border-slate-200">ครั้ง</th>
                        <th className="p-2 text-sm font-semibold text-slate-600 text-center border border-slate-200">วัน</th>
                    </React.Fragment>
                ))}
                <th className="p-2 text-sm font-semibold text-slate-600 text-center border border-slate-200 bg-slate-100">ครั้ง</th>
                <th className="p-2 text-sm font-semibold text-slate-600 text-center border border-slate-200 bg-slate-100">วัน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {aggregatedStats.length > 0 ? (
                aggregatedStats.map((person) => (
                  <tr key={person.name} className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="p-3 text-sm text-slate-700 font-semibold border-x border-slate-200 text-left">{person.name}</td>
                    {leaveCategories.map(cat => (
                        <React.Fragment key={`${person.name}-${cat.key}`}>
                         <td className={`${tdStyle} border-l border-slate-200`}>{person.stats[cat.key].times > 0 ? person.stats[cat.key].times : '-'}</td>
                         <td className={`${tdStyle} border-r border-slate-200`}>{person.stats[cat.key].days > 0 ? person.stats[cat.key].days : '-'}</td>
                        </React.Fragment>
                    ))}
                    <td className={`${tdStyle} border-l border-slate-200 font-bold bg-slate-50`}>{person.total.times > 0 ? person.total.times : '-'}</td>
                    <td className={`${tdStyle} border-r border-slate-200 font-bold bg-slate-50`}>{person.total.days > 0 ? person.total.days : '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-slate-500">
                      ไม่มีข้อมูลบุคลากรในฐานข้อมูล <br/>กรุณาเพิ่มข้อมูลที่แท็บ 'บุคลากร'
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Monthly Leave Calendar */}
      <div>
        <h3 className="text-2xl font-bold mb-6 text-center text-slate-700">ปฏิทินการลา</h3>
        {renderMonthlyCalendar()}
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-6 text-center text-slate-700">ประวัติการลา</h3>
        <div className="mb-6">
            <label htmlFor="search-personnel" className="sr-only">ค้นหาบุคลากร</label>
            <input 
                type="text" 
                id="search-personnel"
                placeholder="ค้นหาชื่อบุคลากร..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-sm p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />
        </div>
        
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-slate-100">
                    <tr>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">ชื่อ-สกุล</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">ประเภทการลา</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">วันที่เริ่ม</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">วันที่สิ้นสุด</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-center text-slate-800">จำนวนวัน</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-center text-slate-800">สถานะ</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-center text-slate-800">จัดการ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {filteredLeaveHistory.length > 0 ? (
                        filteredLeaveHistory.map(req => (
                            <tr key={req.id} className="bg-white hover:bg-slate-50 transition-colors">
                                <td className="p-3 text-sm text-slate-700 font-semibold">{req.personnel.name}</td>
                                <td className="p-3 text-sm text-slate-600">{req.leaveType}</td>
                                <td className="p-3 text-sm text-slate-600">{new Date(req.startDate + 'T00:00:00').toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                <td className="p-3 text-sm text-slate-600">{new Date(req.endDate + 'T00:00:00').toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                <td className="p-3 text-sm text-slate-600 text-center">{calculateWorkingDays(req.startDate, req.endDate)}</td>
                                <td className="p-3 text-sm text-slate-600 text-center">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        req.status === LeaveStatus.APPROVED ? 'bg-green-100 text-green-800' :
                                        req.status === LeaveStatus.PENDING ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {req.status}
                                    </span>
                                </td>
                                <td className="p-3 text-sm text-slate-600 text-center">
                                    <button 
                                        onClick={() => setLeaveToDelete(req)}
                                        className="text-red-500 hover:text-red-700 transition-colors p-1 rounded-full"
                                        title="ลบข้อมูล"
                                    >
                                        <TrashIcon />
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-500">
                                {leaveRequests.length > 0 ? 'ไม่พบประวัติการลาที่ตรงกับคำค้นหา' : 'ยังไม่มีประวัติการลา'}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Print Configuration Modal */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="print-options-title">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
                <h4 id="print-options-title" className="text-xl font-bold text-slate-800 mb-4 text-center">ตั้งค่าการพิมพ์รายงาน</h4>
                
                <div className="space-y-4 mb-6 max-h-[60vh] overflow-y-auto px-1">
                    <div className="border-b pb-2">
                        <h5 className="font-semibold text-slate-700 mb-2">ผู้รายงาน</h5>
                        <div className="space-y-3">
                            <div>
                                <label htmlFor="reporterName" className={labelStyle}>ชื่อ-สกุล</label>
                                <input 
                                    type="text" 
                                    id="reporterName" 
                                    value={reporterName} 
                                    onChange={(e) => setReporterName(e.target.value)}
                                    className={inputStyle}
                                    placeholder="กรอกชื่อผู้รายงาน"
                                />
                            </div>
                            <div>
                                <label htmlFor="reporterPosition" className={labelStyle}>ตำแหน่ง</label>
                                <input 
                                    type="text" 
                                    id="reporterPosition" 
                                    value={reporterPosition} 
                                    onChange={(e) => setReporterPosition(e.target.value)}
                                    className={inputStyle}
                                    placeholder="กรอกตำแหน่ง"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h5 className="font-semibold text-slate-700 mb-2">ผู้บังคับบัญชา (รับทราบ)</h5>
                        <div className="space-y-3">
                            <div>
                                <label htmlFor="supervisorName" className={labelStyle}>ชื่อ-สกุล</label>
                                <input 
                                    type="text" 
                                    id="supervisorName" 
                                    value={supervisorName} 
                                    onChange={(e) => setSupervisorName(e.target.value)}
                                    className={inputStyle}
                                    placeholder="กรอกชื่อผู้บังคับบัญชา"
                                />
                            </div>
                            <div>
                                <label className={labelStyle}>ตำแหน่ง</label>
                                <div className="space-y-2 mt-2">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="supervisorPosition" 
                                            checked={supervisorPositionType === 'DIRECTOR'}
                                            onChange={() => setSupervisorPositionType('DIRECTOR')}
                                            className="text-sky-600 focus:ring-sky-500"
                                        />
                                        <span className="text-sm text-slate-700">ผู้อำนวยการโรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="supervisorPosition" 
                                            checked={supervisorPositionType === 'ACTING'}
                                            onChange={() => setSupervisorPositionType('ACTING')}
                                            className="text-sky-600 focus:ring-sky-500"
                                        />
                                        <span className="text-sm text-slate-700">รักษาการในตำแหน่งผู้อำนวยการโรงเรียนบ้านควนดินสอ (กรป.กลางอุปถัมภ์)</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={executePrint}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors font-semibold text-sm"
                    >
                        <PrinterIcon />
                        พิมพ์ทันที
                    </button>
                    <button
                        onClick={executeDownloadWord}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors font-semibold text-sm"
                    >
                        <FileWordIcon />
                        โหลด Word
                    </button>
                </div>
                <div className="mt-4 text-center">
                     <button
                        onClick={() => setIsPrintModalOpen(false)}
                        className="text-slate-500 hover:text-slate-700 font-medium text-sm underline"
                    >
                        ยกเลิก
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Delete Leave Confirmation Modal */}
      {leaveToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-leave-dialog-title">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-md w-full">
                <h4 id="delete-leave-dialog-title" className="text-xl font-bold text-slate-800 mb-4 text-center">ยืนยันการลบข้อมูล</h4>
                <div className="text-center text-slate-600 mb-6">
                    <p>คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการลาของ</p>
                    <p className="font-bold text-lg mt-1">{leaveToDelete.personnel.name}</p>
                    <p className="text-sm mt-2">
                        วันที่ {new Date(leaveToDelete.startDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })} ถึง {new Date(leaveToDelete.endDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="text-xs text-red-500 mt-4">การกระทำนี้ไม่สามารถย้อนกลับได้</p>
                </div>
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => setLeaveToDelete(null)}
                        className="font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                    >
                        ยกเลิก
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirmDelete}
                        className="font-semibold px-6 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                        ยืนยันการลบ
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default LeaveStatistics;
