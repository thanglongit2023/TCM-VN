import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Visit, Patient, Disease, TreatmentMethod, Protocol } from '../types';
import { Button, Input, Select, Modal, Card, Badge } from '../components/UI';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';

export const Visits: React.FC = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [filtered, setFiltered] = useState<Visit[]>([]);
  const [search, setSearch] = useState('');
  
  // Lookups
  const [patients, setPatients] = useState<Patient[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [methods, setMethods] = useState<TreatmentMethod[]>([]);
  const [protocols, setProtocols] = useState<Protocol[]>([]);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  
  const initialForm = {
    visit_code: '', patient_id: '', visit_date: new Date().toISOString().split('T')[0],
    symptoms: '', diagnosis_text: '', disease_id: '', treatment_method_id: '', protocol_id: '', notes: ''
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setVisits(db.getVisits().sort((a,b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime()));
    setPatients(db.getPatients());
    setDiseases(db.getDiseases());
    setMethods(db.getMethods());
    setProtocols(db.getProtocols());
  };

  useEffect(() => {
    const s = search.toLowerCase();
    setFiltered(visits.filter(v => {
      const pName = patients.find(p => p.id === v.patient_id)?.full_name.toLowerCase() || '';
      return v.visit_code.toLowerCase().includes(s) || pName.includes(s);
    }));
  }, [search, visits, patients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      id: editingVisit ? editingVisit.id : '',
      created_at: editingVisit ? editingVisit.created_at : new Date().toISOString(),
    } as Visit;
    db.saveVisit(payload);
    setIsModalOpen(false);
    loadData();
  };

  const handleEdit = (v: Visit) => {
    setEditingVisit(v);
    setFormData({
      visit_code: v.visit_code, patient_id: v.patient_id, 
      visit_date: v.visit_date.split('T')[0],
      symptoms: v.symptoms, diagnosis_text: v.diagnosis_text,
      disease_id: v.disease_id || '', treatment_method_id: v.treatment_method_id || '',
      protocol_id: v.protocol_id || '', notes: v.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Xóa lượt khám này?')) {
      db.deleteVisit(id);
      loadData();
    }
  };

  const openNew = () => {
    setEditingVisit(null);
    setFormData({ ...initialForm, visit_code: `V${Math.floor(Date.now() / 1000)}` });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Quản lý lượt khám</h1>
        <Button onClick={openNew}><Plus size={18} /> Thêm lượt khám</Button>
      </div>

      <Card className="p-4">
        <div className="mb-4 max-w-md relative">
           <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
           <input 
              type="text" 
              placeholder="Tìm theo mã, tên bệnh nhân..." 
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3">Ngày</th>
                <th className="px-6 py-3">Mã LK</th>
                <th className="px-6 py-3">Bệnh nhân</th>
                <th className="px-6 py-3">Chẩn đoán</th>
                <th className="px-6 py-3">Phương pháp</th>
                <th className="px-6 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => {
                const p = patients.find(p => p.id === v.patient_id);
                const m = methods.find(m => m.id === v.treatment_method_id);
                return (
                  <tr key={v.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                    <td className="px-6 py-4">{new Date(v.visit_date).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{v.visit_code}</td>
                    <td className="px-6 py-4 font-medium">{p?.full_name}</td>
                    <td className="px-6 py-4 max-w-xs truncate">{v.diagnosis_text}</td>
                    <td className="px-6 py-4">{m ? <Badge color="green">{m.method_name}</Badge> : '-'}</td>
                    <td className="px-6 py-4 text-right">
                       <Button variant="ghost" className="p-1 inline-block" onClick={() => handleEdit(v)}><Edit2 size={16} /></Button>
                       <Button variant="ghost" className="p-1 text-red-600 inline-block" onClick={() => handleDelete(v.id)}><Trash2 size={16} /></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Thông tin lượt khám">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
             <Input label="Mã lượt khám" value={formData.visit_code} onChange={e => setFormData({...formData, visit_code: e.target.value})} required />
             <Input type="date" label="Ngày khám" value={formData.visit_date} onChange={e => setFormData({...formData, visit_date: e.target.value})} required />
          </div>
          <Select 
            label="Bệnh nhân" 
            value={formData.patient_id} 
            onChange={e => setFormData({...formData, patient_id: e.target.value})}
            options={[{value: '', label: '-- Chọn bệnh nhân --'}, ...patients.map(p => ({value: p.id, label: `${p.patient_code} - ${p.full_name}`}))]}
            required
          />
          <Input label="Triệu chứng" value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
             <Select 
                label="Bệnh (Danh mục)" 
                value={formData.disease_id}
                onChange={e => setFormData({...formData, disease_id: e.target.value})}
                options={[{value: '', label: '-- Chọn bệnh --'}, ...diseases.map(d => ({value: d.id, label: d.disease_name}))]} 
             />
             <Select 
                label="Phương pháp ĐT" 
                value={formData.treatment_method_id}
                onChange={e => setFormData({...formData, treatment_method_id: e.target.value})}
                options={[{value: '', label: '-- Chọn phương pháp --'}, ...methods.map(m => ({value: m.id, label: m.method_name}))]} 
             />
          </div>
          <Input label="Chẩn đoán chi tiết" value={formData.diagnosis_text} onChange={e => setFormData({...formData, diagnosis_text: e.target.value})} required />
          <Select 
              label="Phác đồ / Phương huyệt" 
              value={formData.protocol_id}
              onChange={e => setFormData({...formData, protocol_id: e.target.value})}
              options={[{value: '', label: '-- Chọn phác đồ --'}, ...protocols.map(p => ({value: p.id, label: p.protocol_name}))]} 
          />
          <div className="grid grid-cols-1 gap-1">
             <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Ghi chú</label>
             <textarea className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
