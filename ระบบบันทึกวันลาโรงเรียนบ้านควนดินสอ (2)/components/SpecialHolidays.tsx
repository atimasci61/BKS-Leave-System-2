import React, { useState, useMemo } from 'react';
import { publicHolidays } from '../data/holidays';
import { Holiday } from '../types';
import TrashIcon from './icons/TrashIcon';

interface SpecialHolidaysProps {
  customHolidays: Holiday[];
  setCustomHolidays: React.Dispatch<React.SetStateAction<Holiday[]>>;
}

const SpecialHolidays: React.FC<SpecialHolidaysProps> = ({ customHolidays, setCustomHolidays }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayName, setNewHolidayName] = useState('');
  const [holidayToDelete, setHolidayToDelete] = useState<string | null>(null);

  const allHolidays = useMemo(() => {
    const holidayMap = new Map<string, string>();
    [...publicHolidays, ...customHolidays].forEach(h => {
        holidayMap.set(h.date, h.name);
    });
    return holidayMap;
  }, [customHolidays]);

  const changeMonth = (offset: number) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };
  
  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHolidayDate && newHolidayName.trim()) {
      if (allHolidays.has(newHolidayDate)) {
        alert('วันหยุดนี้มีอยู่แล้ว');
        return;
      }
      setCustomHolidays([...customHolidays, { date: newHolidayDate, name: newHolidayName.trim() }]);
      setNewHolidayDate('');
      setNewHolidayName('');
    } else {
        alert('กรุณากรอกวันที่และชื่อวันหยุด');
    }
  };
  
  const handleDeleteHoliday = (date: string) => {
    setCustomHolidays(customHolidays.filter(h => h.date !== date));
  };
  
  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`blank-${i}`} className="p-2"></div>);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const today = new Date();
        const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isHoliday = allHolidays.has(dateStr);
        
        let dayClasses = "flex items-center justify-center h-10 w-10 rounded-full text-sm transition-colors duration-200";
        if (isToday) dayClasses += " bg-sky-600 text-white font-bold";
        else if (isHoliday) dayClasses += " bg-emerald-100 text-emerald-700 font-semibold";
        else dayClasses += " text-slate-700 hover:bg-sky-100";
      
        days.push(
          <div key={day} className="p-1 flex justify-center items-center">
            <div className={dayClasses} title={isHoliday ? allHolidays.get(dateStr) : ''}>
              {day}
            </div>
          </div>
        );
    }
    
    const weekdays = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
    
    return (
      <>
        <div className="flex justify-between items-center mb-4">
          <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-200 transition-colors">&lt;</button>
          <h4 className="font-semibold text-lg text-slate-800">
            {`${currentDate.toLocaleString('th-TH', { month: 'long' })} พ.ศ. ${currentDate.getFullYear() + 543}`}
          </h4>
          <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-200 transition-colors">&gt;</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 font-bold mb-2">
            {weekdays.map(day => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
            {days}
        </div>
      </>
    );
  };
  
  const holidaysThisMonth = [...publicHolidays, ...customHolidays]
    .filter(h => {
        const d = new Date(h.date + "T00:00:00");
        return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    })
    .sort((a,b) => new Date(a.date).getDate() - new Date(b.date).getDate());

  const inputStyle = "w-full bg-white border border-gray-300 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500";
  const labelStyle = "block text-slate-600 text-sm font-bold mb-2";

  return (
    <div className="w-full h-full p-6 sm:p-8 bg-white rounded-xl shadow-md flex flex-col">
        <h3 className="text-2xl font-bold mb-6 text-center text-slate-700">ปฏิทินวันหยุดพิเศษ</h3>
        
        {renderCalendar()}

        <hr className="my-6" />

        <div>
            <h4 className="font-semibold text-slate-700 mb-2">วันหยุดในเดือนนี้</h4>
            <div className="max-h-24 overflow-y-auto pr-2 space-y-1 text-sm">
                {holidaysThisMonth.length > 0 ? (
                    holidaysThisMonth.map(h => (
                       <div key={h.date} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                            <span>
                                {new Date(h.date + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}: {h.name}
                            </span>
                            {!publicHolidays.find(ph => ph.date === h.date) && (
                               <button onClick={() => setHolidayToDelete(h.date)} className="text-red-500 hover:text-red-700 transition-colors">
                                   <TrashIcon />
                               </button>
                            )}
                       </div>
                    ))
                ) : <p className="text-slate-500">ไม่มีวันหยุดในเดือนนี้</p>}
            </div>
        </div>
        
        <hr className="my-6" />

        <div>
            <h4 className="font-semibold text-slate-700 mb-4">เพิ่มวันหยุดเอง</h4>
            <form onSubmit={handleAddHoliday} className="space-y-4">
                <div>
                    <label className={labelStyle} htmlFor="holiday-date">วันที่</label>
                    <input type="date" id="holiday-date" value={newHolidayDate} onChange={e => setNewHolidayDate(e.target.value)} className={inputStyle} />
                </div>
                <div>
                    <label className={labelStyle} htmlFor="holiday-name">ชื่อวันหยุด</label>
                    <input type="text" id="holiday-name" value={newHolidayName} onChange={e => setNewHolidayName(e.target.value)} placeholder="เช่น วันหยุดพิเศษ" className={inputStyle} />
                </div>
                <div className="flex justify-end">
                    <button type="submit" className="text-white font-bold py-2 px-6 rounded-lg bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors duration-200">
                        เพิ่ม
                    </button>
                </div>
            </form>
        </div>

        {holidayToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
              <h4 id="delete-dialog-title" className="text-lg font-bold text-slate-800 mb-4">ยืนยันการลบ</h4>
              <p className="text-slate-600 mb-6">
                คุณแน่ใจหรือไม่ว่าต้องการลบวันหยุด "{allHolidays.get(holidayToDelete)}"?
              </p>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setHolidayToDelete(null)}
                  className="font-semibold px-4 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    if (holidayToDelete) {
                      handleDeleteHoliday(holidayToDelete);
                    }
                    setHolidayToDelete(null);
                  }}
                  className="font-semibold px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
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

export default SpecialHolidays;