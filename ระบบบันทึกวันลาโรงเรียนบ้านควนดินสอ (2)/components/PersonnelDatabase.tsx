import React, { useState } from 'react';
import { Personnel } from '../types';
import UserPlusIcon from './icons/UserPlusIcon';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';

interface PersonnelDatabaseProps {
  personnel: Personnel[];
  setPersonnel: React.Dispatch<React.SetStateAction<Personnel[]>>;
}

const positions = [
  'ครูผู้ช่วย',
  'ครู',
  'ครูชำนาญการ',
  'ครูชำนาญการพิเศษ',
  'ครูเชี่ยวชาญ',
  'ครูเชี่ยวชาญพิเศษ',
];

const PersonnelDatabase: React.FC<PersonnelDatabaseProps> = ({ personnel, setPersonnel }) => {
  // State for adding new personnel
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPosition, setNewPosition] = useState(positions[0]);
  const [newPhone, setNewPhone] = useState('');

  // State for editing personnel
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [updatedInfo, setUpdatedInfo] = useState<{ name: string; position: string; phone: string }>({ name: '', position: '', phone: '' });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // State for deleting personnel
  const [personnelToDelete, setPersonnelToDelete] = useState<Personnel | null>(null);


  const handleAddPersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim() && newPosition.trim()) {
      const newPerson: Personnel = {
        id: Date.now(),
        name: newName.trim(),
        position: newPosition.trim(),
        phone: newPhone.trim(),
      };
      setPersonnel([...personnel, newPerson]);
      setIsAddModalOpen(false);
      setNewName('');
      setNewPosition(positions[0]);
      setNewPhone('');
    } else {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    }
  };

  const handleOpenEditModal = (person: Personnel) => {
    setEditingPersonnel(person);
    setUpdatedInfo({ name: person.name, position: person.position, phone: person.phone || '' });
    setIsEditModalOpen(true);
  };

  const handleUpdatePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (updatedInfo.name.trim() && updatedInfo.position.trim()) {
        setIsEditModalOpen(false);
        setIsConfirmModalOpen(true);
    } else {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    }
  };

  const handleConfirmUpdate = () => {
    if (!editingPersonnel) return;

    setPersonnel(personnel.map(p =>
        p.id === editingPersonnel.id
            ? { ...p, name: updatedInfo.name.trim(), position: updatedInfo.position.trim(), phone: updatedInfo.phone.trim() }
            : p
    ));
    
    setIsConfirmModalOpen(false);
    setEditingPersonnel(null);
    setUpdatedInfo({ name: '', position: '', phone: '' });
  };

  const handleConfirmDelete = () => {
    if (!personnelToDelete) return;
    setPersonnel(personnel.filter(p => p.id !== personnelToDelete.id));
    setPersonnelToDelete(null);
  };


  const inputStyle = "w-full bg-white border border-gray-300 rounded-lg py-3 px-4 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500";
  const labelStyle = "block text-slate-600 text-sm font-bold mb-2";

  return (
    <div className="w-full p-6 sm:p-8 bg-white rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-slate-700">ฐานข้อมูลบุคลากร</h3>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 text-white font-bold py-2 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors duration-200"
        >
          <UserPlusIcon />
          <span>เพิ่มบุคลากร</span>
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">ชื่อ-สกุล</th>
              <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">ตำแหน่ง</th>
              <th className="p-3 text-sm font-semibold tracking-wide text-left text-slate-800">เบอร์โทรศัพท์</th>
              <th className="p-3 text-sm font-semibold tracking-wide text-center text-slate-800">การดำเนินการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {personnel.length > 0 ? (
              personnel.map((p) => (
                <tr key={p.id} className="bg-white hover:bg-slate-50 transition-colors">
                  <td className="p-3 text-sm text-slate-700 font-semibold">{p.name}</td>
                  <td className="p-3 text-sm text-slate-600">{p.position}</td>
                  <td className="p-3 text-sm text-slate-600">{p.phone || '-'}</td>
                  <td className="p-3 text-sm text-slate-600 text-center">
                    <button onClick={() => handleOpenEditModal(p)} className="text-sky-600 hover:text-sky-800 transition-colors p-1 rounded-full mr-2" aria-label={`แก้ไขข้อมูล ${p.name}`}>
                      <PencilIcon />
                    </button>
                    <button onClick={() => setPersonnelToDelete(p)} className="text-red-500 hover:text-red-700 transition-colors p-1 rounded-full" aria-label={`ลบข้อมูล ${p.name}`}>
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500">
                    ยังไม่มีข้อมูลบุคลากร กดปุ่ม 'เพิ่มบุคลากร' เพื่อเริ่มต้น
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Personnel Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="add-personnel-dialog-title">
          <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-md w-full">
            <h4 id="add-personnel-dialog-title" className="text-xl font-bold text-slate-800 mb-6 text-center">เพิ่มข้อมูลบุคลากร</h4>
            <form onSubmit={handleAddPersonnel}>
                <div className="space-y-4">
                  <div>
                      <label htmlFor="name" className={labelStyle}>ชื่อ-สกุล</label>
                      <input
                      type="text"
                      id="name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className={inputStyle}
                      placeholder="กรอกชื่อ-สกุล"
                      required
                      />
                  </div>
                  <div>
                      <label htmlFor="position" className={labelStyle}>ตำแหน่ง</label>
                      <select
                        id="position"
                        value={newPosition}
                        onChange={(e) => setNewPosition(e.target.value)}
                        className={inputStyle}
                        required
                      >
                        {positions.map((pos) => (
                          <option key={pos} value={pos}>{pos}</option>
                        ))}
                      </select>
                  </div>
                  <div>
                      <label htmlFor="phone" className={labelStyle}>เบอร์โทรศัพท์</label>
                      <input
                        type="tel"
                        id="phone"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className={inputStyle}
                        placeholder="กรอกเบอร์โทรศัพท์ (ถ้ามี)"
                      />
                  </div>
                </div>
                <div className="flex justify-end gap-4 mt-8">
                <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                >
                    ยกเลิก
                </button>
                <button
                    type="submit"
                    className="font-semibold px-6 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                    บันทึก
                </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Personnel Modal */}
      {isEditModalOpen && editingPersonnel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="edit-personnel-dialog-title">
          <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-md w-full">
            <h4 id="edit-personnel-dialog-title" className="text-xl font-bold text-slate-800 mb-6 text-center">แก้ไขข้อมูลบุคลากร</h4>
            <form onSubmit={handleUpdatePersonnel}>
                <div className="space-y-4">
                <div>
                    <label htmlFor="edit-name" className={labelStyle}>ชื่อ-สกุล</label>
                    <input
                    type="text"
                    id="edit-name"
                    value={updatedInfo.name}
                    onChange={(e) => setUpdatedInfo({...updatedInfo, name: e.target.value})}
                    className={inputStyle}
                    required
                    />
                </div>
                <div>
                    <label htmlFor="edit-position" className={labelStyle}>ตำแหน่ง</label>
                    <select
                      id="edit-position"
                      value={updatedInfo.position}
                      onChange={(e) => setUpdatedInfo({...updatedInfo, position: e.target.value})}
                      className={inputStyle}
                      required
                    >
                      {positions.map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="edit-phone" className={labelStyle}>เบอร์โทรศัพท์</label>
                    <input
                      type="tel"
                      id="edit-phone"
                      value={updatedInfo.phone}
                      onChange={(e) => setUpdatedInfo({...updatedInfo, phone: e.target.value})}
                      className={inputStyle}
                    />
                </div>
                </div>
                <div className="flex justify-end gap-4 mt-8">
                <button
                    type="button"
                    onClick={() => {setIsEditModalOpen(false); setEditingPersonnel(null);}}
                    className="font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                >
                    ยกเลิก
                </button>
                <button
                    type="submit"
                    className="font-semibold px-6 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                    บันทึก
                </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Edit Modal */}
      {isConfirmModalOpen && editingPersonnel && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-edit-dialog-title">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-lg w-full">
              <h4 id="confirm-edit-dialog-title" className="text-xl font-bold text-slate-800 mb-6 text-center">ตรวจสอบการแก้ไขข้อมูล</h4>
              <div className="space-y-4 text-slate-700 bg-slate-50 p-4 rounded-lg">
                  <div className="grid grid-cols-3 gap-x-4">
                      <span className="font-semibold col-span-1"></span>
                      <span className="font-semibold text-slate-500">ข้อมูลเดิม</span>
                      <span className="font-semibold text-sky-600">ข้อมูลใหม่</span>
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 items-center">
                      <strong className="font-semibold col-span-1">ชื่อ-สกุล:</strong> 
                      <span className="line-through text-slate-500">{editingPersonnel.name}</span>
                      <span>{updatedInfo.name}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 items-center">
                      <strong className="font-semibold col-span-1">ตำแหน่ง:</strong> 
                      <span className="line-through text-slate-500">{editingPersonnel.position}</span>
                      <span>{updatedInfo.position}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 items-center">
                      <strong className="font-semibold col-span-1">เบอร์โทรศัพท์:</strong> 
                      <span className="line-through text-slate-500">{editingPersonnel.phone || '-'}</span>
                      <span>{updatedInfo.phone || '-'}</span>
                  </div>
              </div>
              <p className="text-center text-slate-600 mt-4">คุณต้องการยืนยันการเปลี่ยนแปลงนี้หรือไม่?</p>
              <div className="flex justify-end gap-4 mt-8">
                <button
                  onClick={() => setIsConfirmModalOpen(false)}
                  className="font-semibold px-6 py-2 rounded-lg bg-gray-200 text-slate-700 hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleConfirmUpdate}
                  className="font-semibold px-6 py-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
                >
                  ยืนยันการบันทึก
                </button>
              </div>
            </div>
          </div>
      )}

      {/* Delete Confirmation Modal */}
      {personnelToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-personnel-dialog-title">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl max-w-md w-full">
                <h4 id="delete-personnel-dialog-title" className="text-xl font-bold text-slate-800 mb-4 text-center">ยืนยันการลบข้อมูล</h4>
                <p className="text-center text-slate-600 mb-6">
                    คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลของ <span className="font-bold">{personnelToDelete.name}</span>? <br/>การกระทำนี้ไม่สามารถย้อนกลับได้
                </p>
                <div className="flex justify-end gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => setPersonnelToDelete(null)}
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
export default PersonnelDatabase;