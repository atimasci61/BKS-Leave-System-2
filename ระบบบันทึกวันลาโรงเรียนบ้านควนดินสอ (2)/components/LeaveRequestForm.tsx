import React, { useState, useMemo } from 'react';
import { LeaveType, Personnel, Holiday, LeaveRequest } from '../types';
import SpecialHolidays from './SpecialHolidays';
import { publicHolidays } from '../data/holidays';

interface LeaveRequestFormProps {
  personnel: Personnel[];
  addLeaveRequest: (request: Omit<LeaveRequest, 'id' | 'status'>) => void;
  customHolidays: Holiday[];
  setCustomHolidays: React.Dispatch<React.SetStateAction<Holiday[]>>;
}

const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({ personnel, addLeaveRequest, customHolidays, setCustomHolidays }) => {
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string>('');
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.SICK);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [leaveRequestSummary, setLeaveRequestSummary] = useState<{
    personnel: Personnel;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
    leaveDays: number;
  } | null>(null);
  const [isSubmissionSuccessful, setIsSubmissionSuccessful] = useState<boolean>(false);
  
  const selectedPersonnel = personnel.find(p => p.id.toString() === selectedPersonnelId);

  const allHolidaysMap = useMemo(() => {
    const holidayMap = new Map<string, string>();
    [...publicHolidays, ...customHolidays].forEach(h => {
        holidayMap.set(h.date, h.name);
    });
    return holidayMap;
  }, [customHolidays]);

  const calculateLeaveDays = (start: string, end: string): number => {
    if (!start || !end) return 0;
    
    let count = 0;
    const startDateObj = new Date(start);
    const endDateObj = new Date(end);

    if (startDateObj > endDateObj) return 0;

    let currentDate = new Date(startDateObj.valueOf());

    while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        
        const isHoliday = allHolidaysMap.has(dateStr);

        if (!isWeekend && !isHoliday) {
            count++;
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return count;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPersonnelId || !startDate || !endDate || !reason) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
        alert('วันที่เริ่มลาต้องมาก่อนวันที่สิ้นสุด');
        return;
    }
    if (!selectedPersonnel) return;

    const leaveDays = calculateLeaveDays(startDate, endDate);
    
    setLeaveRequestSummary({
      personnel: selectedPersonnel,
      leaveType,
      startDate,
      endDate,
      reason,
      leaveDays,
    });
  };

  const handleConfirmSubmit = () => {
    if (!leaveRequestSummary) return;

    addLeaveRequest({
      personnel: leaveRequestSummary.personnel,
      leaveType: leaveRequestSummary.leaveType,
      startDate: leaveRequestSummary.startDate,
      endDate: leaveRequestSummary.endDate,
      reason: leaveRequestSummary.reason,
    });
    
    setSelectedPersonnelId('');
    setLeaveType(LeaveType.SICK);
    setStartDate('');
    setEndDate('');
    setReason('');

    setLeaveRequestSummary(null);
    setIsSubmissionSuccessful(true);
  };
  
  const formatDateThai = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return `${date.getDate()} ${date.toLocaleString('th-TH', { month: 'long' })} พ.ศ. ${date.getFullYear() + 543}`;
  };

  const inputStyle = "w-full bg-white border border-gray-300 rounded-lg py-3 px-4 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500";
  const labelStyle = "block text-slate-600 text-sm font-bold mb-2";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 w-full p-6 sm:p-8 bg-white rounded-xl shadow-md">
            <h3 className="text-2xl font-bold mb-6 text-center text-slate-700">แบบฟอร์มใบลา</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className={labelStyle} htmlFor="personnel">
                    ชื่อ-สกุล
                    </label>
                    <select
                    id="personnel"
                    value={selectedPersonnelId}
                    onChange={(e) => setSelectedPersonnelId(e.target.value)}
                    className={inputStyle}
                    >
                    <option value="" disabled>เลือกบุคลากร</option>
                    {personnel.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                    </select>
                </div>
                <div>
                    <label className={labelStyle} htmlFor="position">
                    ตำแหน่ง
                    </label>
                    <input
                    type="text"
                    id="position"
                    value={selectedPersonnel ? selectedPersonnel.position : ''}
                    readOnly
                    className={`${inputStyle} bg-gray-100 cursor-not-allowed`}
                    placeholder="ตำแหน่งจะแสดงอัตโนมัติ"
                    />
                </div>
                </div>

                <div>
                <label className={labelStyle} htmlFor="leaveType">
                    ประเภทการลา
                </label>
                <select
                    id="leaveType"
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                    className={inputStyle}
                >
                    {Object.values(LeaveType).map((type) => (
                    <option key={type} value={type}>{type}</option>
                    ))}
                </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className={labelStyle} htmlFor="startDate">
                    วันที่เริ่มลา
                    </label>
                    <input
                    type="date"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={inputStyle}
                    />
                </div>
                <div>
                    <label className={labelStyle} htmlFor="endDate">
                    วันที่สิ้นสุด
                    </label>
                    <input
                    type="date"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={inputStyle}
                    />
                </div>
                </div>

                <div>
                <label className={labelStyle} htmlFor="reason">
                    เหตุผลการลา
                </label>
                <textarea
                    id="reason"
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className={inputStyle}
                    placeholder="ระบุเหตุผล..."
                />
                </div>

                <div className="flex justify-center pt-4">
                <button
                    type="submit"
                    className="text-white font-bold py-3 px-8 rounded-lg bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors duration-200"
                >
                    ส่งใบลา
                </button>
                </div>
            </form>
        </div>

        <div className="lg:col-span-2">
            <SpecialHolidays customHolidays={customHolidays} setCustomHolidays={setCustomHolidays} />
        </div>

        {leaveRequestSummary && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="summary-dialog-title">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-lg w-full">
              <h4 id="summary-dialog-title" className="text-xl font-bold text-slate-800 mb-6 text-center">สรุปรายละเอียดการลา</h4>
              <div className="space-y-3 text-slate-700">
                  <p><strong>ชื่อ-สกุล:</strong> {leaveRequestSummary.personnel.name}</p>
                  <p><strong>ตำแหน่ง:</strong> {leaveRequestSummary.personnel.position}</p>
                  <p><strong>ประเภทการลา:</strong> {leaveRequestSummary.leaveType}</p>
                  <p><strong>ตั้งแต่วันที่:</strong> {formatDateThai(leaveRequestSummary.startDate)}</p>
                  <p><strong>ถึงวันที่:</strong> {formatDateThai(leaveRequestSummary.endDate)}</p>
                  <p><strong>จำนวนวันลา:</strong> <span className="font-bold text-sky-600 text-lg">{leaveRequestSummary.leaveDays} วัน</span> <br/><span className="text-sm text-slate-500">(ไม่นับรวมวันหยุดราชการและวันหยุดพิเศษ)</span></p>
                  <div><strong>เหตุผล:</strong> <p className="mt-1 pl-2 border-l-2 border-gray-200">{leaveRequestSummary.reason}</p></div>
              </div>
              <div className="flex justify-end gap-4 mt-8">
                <button
                  onClick={() => setLeaveRequestSummary(null)}
                  className="font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleConfirmSubmit}
                  className="font-semibold px-6 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                  ยืนยันการบันทึก
                </button>
              </div>
            </div>
          </div>
        )}

        {isSubmissionSuccessful && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="success-dialog-title">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-sm w-full text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 id="success-dialog-title" className="text-xl font-bold text-slate-800 mb-4">บันทึกข้อมูลเรียบร้อย</h4>
                <p className="text-slate-600 mb-6">
                    ระบบได้บันทึกข้อมูลการลาของคุณแล้ว
                </p>
                <button
                  onClick={() => setIsSubmissionSuccessful(false)}
                  className="w-full font-semibold px-4 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                  ปิด
                </button>
            </div>
          </div>
        )}
    </div>
  );
};

export default LeaveRequestForm;