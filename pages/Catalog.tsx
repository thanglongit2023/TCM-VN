import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Card, Button, Input, Modal } from '../components/UI';
import { Edit2, Trash2, Plus } from 'lucide-react';

interface CatalogProps {
  type: 'disease' | 'method';
}

export const Catalog: React.FC<CatalogProps> = ({ type }) => {
  const [data, setData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>({});
  
  const config = type === 'disease' ? {
    title: 'Danh mục Bệnh',
    get: () => db.getDiseases(),
    save: (d: any) => db.saveDisease(d),
    del: (id: string) => db.deleteDisease(id),
    fields: [
      { key: 'disease_code', label: 'Mã bệnh', req: true },
      { key: 'disease_name', label: 'Tên bệnh', req: true },
      { key: 'common_symptoms', label: 'Triệu chứng thường gặp', area: true },
      { key: 'description', label: 'Mô tả / Nguyên nhân', area: true },
    ]
  } : {
    title: 'Phương pháp điều trị',
    get: () => db.getMethods(),
    save: (d: any) => db.saveMethod(d),
    del: (id: string) => db.deleteMethod(id),
    fields: [
      { key: 'method_code', label: 'Mã PP', req: true },
      { key: 'method_name', label: 'Tên phương pháp', req: true },
      { key: 'description', label: 'Mô tả', area: true },
    ]
  };

  useEffect(() => {
    setData(config.get());
  }, [type]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    config.save(formData);
    setIsModalOpen(false);
    setData(config.get());
  };

  const openEdit = (item: any) => {
    setFormData({ ...item });
    setIsModalOpen(true);
  };
  
  const openNew = () => {
    setFormData({});
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{config.title}</h1>
         <Button onClick={openNew}><Plus size={18} /> Thêm mới</Button>
       </div>
       
       <Card className="overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-700 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Mã</th>
                <th className="px-6 py-3">Tên</th>
                <th className="px-6 py-3">Mô tả</th>
                <th className="px-6 py-3 text-right">#</th>
              </tr>
            </thead>
            <tbody>
              {data.map(item => (
                <tr key={item.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-mono font-medium">{item[config.fields[0].key]}</td>
                  <td className="px-6 py-4 font-bold">{item[config.fields[1].key]}</td>
                  <td className="px-6 py-4 truncate max-w-xs text-gray-500">{item[config.fields[2].key]}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 mr-3"><Edit2 size={16}/></button>
                    <button onClick={() => {if(confirm('Xóa?')) {config.del(item.id); setData(config.get())}}} className="text-red-600 hover:text-red-800"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
       </Card>

       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData.id ? 'Sửa' : 'Thêm mới'}>
          <form onSubmit={handleSave} className="space-y-4">
             {config.fields.map(f => (
               <div key={f.key}>
                 <label className="block text-sm font-medium mb-1">{f.label}</label>
                 {f.area ? (
                   <textarea 
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" 
                      rows={3}
                      value={formData[f.key] || ''}
                      onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                   />
                 ) : (
                   <Input 
                     value={formData[f.key] || ''} 
                     onChange={e => setFormData({...formData, [f.key]: e.target.value})}
                     required={f.req}
                   />
                 )}
               </div>
             ))}
             <div className="flex justify-end pt-4"><Button type="submit">Lưu</Button></div>
          </form>
       </Modal>
    </div>
  );
};
