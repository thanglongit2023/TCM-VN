import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Patient, Gender } from '../types';
import { Button, Input, Select, Modal, Card, Badge } from '../components/UI';
import { Plus, Search, Edit2, Trash2, FileText } from 'lucide-react';

export const Patients: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filtered, setFiltered] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  // Form State
  const initialForm = {
    patient_code: '', full_name: '', gender: Gender.MALE, birth_year: 1980,
    phone: '', address: '', symptoms: '', medical_history: '', diagnosis_text: ''
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const s = search.toLowerCase();
    setFiltered(patients.filter(p => 
      p.full_name.toLowerCase().includes(s) || 
      p.phone.includes(s) || 
      p.patient_code.toLowerCase().includes(s)
    ));
  }, [search, patients]);

  const loadData = () => {
    const data = db.getPatients();
    setPatients(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      id: editingPatient ? editingPatient.id : '',
      created_at: editingPatient ? editingPatient.created_at : '', // DB handles this
    } as Patient;
    
    db.savePatient(payload);
    setIsModalOpen(false);
    loadData();
  };

  const handleEdit = (p: Patient) => {
    setEditingPatient(p);
    setFormData({
      patient_code: p.patient_code, full_name: p.full_name, gender: p.gender,
      birth_year: p.birth_year, phone: p.phone, address: p.address,
      symptoms: p.symptoms || '', medical_history: p.medical_history || '',
      diagnosis_text: p.diagnosis_text || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa bệnh nhân này?')) {
      db.deletePatient(id);
      loadData();
    }
  };

  const openNew = () => {
    setEditingPatient(null);
    setFormData({ ...initialForm, patient_code: `BN${Math.floor(Math.random()*10000)}` });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Danh sách bệnh nhân</h1>
        <Button onClick={openNew}>
          <Plus size={18} /> Thêm bệnh nhân
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Tìm tên, mã BN, SĐT..." 
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Mã BN</th>
                <th className="px-6 py-3">Họ tên</th>
                <th className="px-6 py-3">Năm sinh (Tuổi)</th>
                <th className="px-6 py-3">Giới tính</th>
                <th className="px-6 py-3">SĐT</th>
                <th className="px-6 py-3">Địa chỉ</th>
                <th className="px-6 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{p.patient_code}</td>
                  <td className="px-6 py-4">{p.full_name}</td>
                  <td className="px-6 py-4">{p.birth_year} ({new Date().getFullYear() - p.birth_year})</td>
                  <td className="px-6 py-4">
                    <Badge color={p.gender === Gender.MALE ? 'blue' : p.gender === Gender.FEMALE ? 'red' : 'yellow'}>
                      {p.gender}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">{p.phone}</td>
                  <td className="px-6 py-4 truncate max-w-[150px]">{p.address}</td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <Button variant="ghost" className="p-1" onClick={() => handleEdit(p)}><Edit2 size={16} /></Button>
                    <Button variant="ghost" className="p-1 text-red-600 hover:text-red-700" onClick={() => handleDelete(p.id)}><Trash2 size={16} /></Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    Không tìm thấy dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingPatient ? 'Sửa thông tin bệnh nhân' : 'Thêm bệnh nhân mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Mã BN" value={formData.patient_code} onChange={e => setFormData({...formData, patient_code: e.target.value})} required />
            <Input label="Họ tên" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Giới tính" value={formData.gender} options={[{value: 'Nam', label: 'Nam'}, {value: 'Nữ', label: 'Nữ'}, {value: 'Khác', label: 'Khác'}]} onChange={e => setFormData({...formData, gender: e.target.value as Gender})} />
            <Input type="number" label="Năm sinh" value={formData.birth_year} onChange={e => setFormData({...formData, birth_year: parseInt(e.target.value)})} required />
          </div>
          <Input label="SĐT" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required />
          <Input label="Địa chỉ" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          
          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-3 text-gray-700 dark:text-gray-300">Thông tin y tế cơ bản</h4>
            <Input label="Triệu chứng chính" className="mb-3" value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} />
            <div className="grid grid-cols-1 gap-3">
               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tiền sử bệnh</label>
               <textarea className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" rows={2} value={formData.medical_history} onChange={e => setFormData({...formData, medical_history: e.target.value})}></textarea>
            </div>
            <div className="grid grid-cols-1 gap-3 mt-3">
               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Chẩn đoán sơ bộ</label>
               <textarea className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" rows={2} value={formData.diagnosis_text} onChange={e => setFormData({...formData, diagnosis_text: e.target.value})}></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
