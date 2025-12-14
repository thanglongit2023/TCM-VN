import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Protocol, Acupoint, ProtocolAcupoint } from '../types';
import { Button, Input, Modal, Card, Badge } from '../components/UI';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, X, Info } from 'lucide-react';

export const Protocols: React.FC = () => {
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [acupoints, setAcupoints] = useState<Acupoint[]>([]);
  const [activeTab, setActiveTab] = useState<'protocols' | 'acupoints'>('protocols');

  // Protocol Modal State
  const [isProtoModalOpen, setIsProtoModalOpen] = useState(false);
  const [editingProto, setEditingProto] = useState<Protocol | null>(null);
  const [protoForm, setProtoForm] = useState<{
    code: string, name: string, desc: string, 
    selectedPoints: {id: string, name: string, note: string}[]
  }>({ code: '', name: '', desc: '', selectedPoints: [] });
  const [pointToAdd, setPointToAdd] = useState('');

  // Acupoint Modal State
  const [isPointModalOpen, setIsPointModalOpen] = useState(false);
  const [pointForm, setPointForm] = useState({code: '', name: '', meridian: '', location: ''});
  const [editingPoint, setEditingPoint] = useState<Acupoint | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProtocols(db.getProtocols());
    setAcupoints(db.getAcupoints());
  };

  // --- Protocol Logic ---
  const handleOpenProto = (p?: Protocol) => {
    if (p) {
      setEditingProto(p);
      const points = p.acupoints
        .sort((a,b) => a.order_no - b.order_no)
        .map(pa => {
          const ap = acupoints.find(x => x.id === pa.acupoint_id);
          return {
            id: pa.acupoint_id,
            name: ap?.acupoint_name || 'Unknown',
            note: pa.technique_note || ''
          };
        });
      setProtoForm({ code: p.protocol_code, name: p.protocol_name, desc: p.description || '', selectedPoints: points });
    } else {
      setEditingProto(null);
      setProtoForm({ code: `P${Math.floor(Date.now()/1000)}`, name: '', desc: '', selectedPoints: [] });
    }
    setIsProtoModalOpen(true);
  };

  const handleAddPointToProto = () => {
    if (!pointToAdd) return;
    const ap = acupoints.find(a => a.id === pointToAdd);
    if (ap && !protoForm.selectedPoints.find(p => p.id === ap.id)) {
      setProtoForm(prev => ({
        ...prev,
        selectedPoints: [...prev.selectedPoints, { id: ap.id, name: ap.acupoint_name, note: '' }]
      }));
    }
    setPointToAdd('');
  };

  const handleRemovePoint = (idx: number) => {
    const newPoints = [...protoForm.selectedPoints];
    newPoints.splice(idx, 1);
    setProtoForm({ ...protoForm, selectedPoints: newPoints });
  };

  const handleMovePoint = (idx: number, dir: -1 | 1) => {
    if ((idx === 0 && dir === -1) || (idx === protoForm.selectedPoints.length - 1 && dir === 1)) return;
    const newPoints = [...protoForm.selectedPoints];
    const temp = newPoints[idx];
    newPoints[idx] = newPoints[idx + dir];
    newPoints[idx + dir] = temp;
    setProtoForm({ ...protoForm, selectedPoints: newPoints });
  };

  const saveProto = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPoints: ProtocolAcupoint[] = protoForm.selectedPoints.map((p, idx) => ({
      acupoint_id: p.id,
      order_no: idx + 1,
      technique_note: p.note
    }));

    const payload: Protocol = {
      id: editingProto ? editingProto.id : '',
      protocol_code: protoForm.code,
      protocol_name: protoForm.name,
      description: protoForm.desc,
      acupoints: finalPoints
    };
    db.saveProtocol(payload);
    setIsProtoModalOpen(false);
    loadData();
  };

  // --- Acupoint Logic ---
  const savePoint = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
       id: editingPoint ? editingPoint.id : '',
       acupoint_code: pointForm.code, acupoint_name: pointForm.name,
       meridian: pointForm.meridian, location_desc: pointForm.location
    } as Acupoint;
    db.saveAcupoint(payload);
    setIsPointModalOpen(false);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Thư viện Huyệt & Phác đồ</h1>
        <div className="bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 inline-flex">
           <button onClick={() => setActiveTab('protocols')} className={`px-4 py-2 text-sm rounded-md ${activeTab === 'protocols' ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500'}`}>Phác đồ</button>
           <button onClick={() => setActiveTab('acupoints')} className={`px-4 py-2 text-sm rounded-md ${activeTab === 'acupoints' ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500'}`}>Huyệt vị</button>
        </div>
      </div>

      {activeTab === 'protocols' ? (
        <>
          <div className="flex justify-end mb-4"><Button onClick={() => handleOpenProto()}>+ Tạo phác đồ</Button></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {protocols.map(p => (
               <Card key={p.id} className="hover:shadow-md transition-shadow">
                 <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500 font-mono">{p.protocol_code}</span>
                      <h3 className="font-bold text-lg text-gray-800 dark:text-white">{p.protocol_name}</h3>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleOpenProto(p)} className="p-1 text-gray-400 hover:text-blue-500"><Edit2 size={16} /></button>
                      <button onClick={() => {if(confirm('Xóa?')) {db.deleteProtocol(p.id); loadData()}}} className="p-1 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                 </div>
                 <p className="text-sm text-gray-500 mb-4 line-clamp-2">{p.description || 'Chưa có mô tả'}</p>
                 <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase">Các huyệt:</p>
                    <div className="flex flex-wrap gap-2">
                       {p.acupoints.sort((a,b) => a.order_no - b.order_no).map(ap => {
                          const name = acupoints.find(x => x.id === ap.acupoint_id)?.acupoint_name;
                          return <Badge key={ap.acupoint_id} color="green">{name}</Badge>;
                       })}
                    </div>
                 </div>
               </Card>
             ))}
          </div>
        </>
      ) : (
        <>
           <div className="flex justify-end mb-4"><Button onClick={() => { setEditingPoint(null); setPointForm({code: '', name: '', meridian: '', location: ''}); setIsPointModalOpen(true); }}>+ Thêm huyệt</Button></div>
           <Card className="overflow-hidden">
             <table className="w-full text-sm text-left text-gray-500">
               <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 uppercase text-xs">
                 <tr>
                   <th className="px-6 py-3">Mã</th>
                   <th className="px-6 py-3">Tên huyệt</th>
                   <th className="px-6 py-3">Kinh lạc</th>
                   <th className="px-6 py-3">Vị trí</th>
                   <th className="px-6 py-3 text-right">#</th>
                 </tr>
               </thead>
               <tbody>
                 {acupoints.map(a => (
                   <tr key={a.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                     <td className="px-6 py-4 font-mono text-xs">{a.acupoint_code}</td>
                     <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{a.acupoint_name}</td>
                     <td className="px-6 py-4">{a.meridian}</td>
                     <td className="px-6 py-4 truncate max-w-xs">{a.location_desc}</td>
                     <td className="px-6 py-4 text-right">
                       <button onClick={() => { setEditingPoint(a); setPointForm({code: a.acupoint_code, name: a.acupoint_name, meridian: a.meridian || '', location: a.location_desc || ''}); setIsPointModalOpen(true); }} className="text-blue-600 hover:underline mr-2">Sửa</button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </Card>
        </>
      )}

      {/* Protocol Modal */}
      <Modal isOpen={isProtoModalOpen} onClose={() => setIsProtoModalOpen(false)} title="Thiết lập Phác đồ">
         <form onSubmit={saveProto}>
            <div className="grid grid-cols-3 gap-4 mb-4">
               <Input label="Mã PĐ" value={protoForm.code} onChange={e => setProtoForm({...protoForm, code: e.target.value})} required />
               <div className="col-span-2"><Input label="Tên phác đồ" value={protoForm.name} onChange={e => setProtoForm({...protoForm, name: e.target.value})} required /></div>
            </div>
            <Input label="Mô tả / Chỉ định" className="mb-4" value={protoForm.desc} onChange={e => setProtoForm({...protoForm, desc: e.target.value})} />
            
            <div className="border-t pt-4 dark:border-gray-700">
               <label className="block text-sm font-medium mb-2">Danh sách huyệt</label>
               <div className="flex gap-2 mb-4">
                  <select className="flex-1 px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" value={pointToAdd} onChange={e => setPointToAdd(e.target.value)}>
                    <option value="">-- Chọn huyệt để thêm --</option>
                    {acupoints.map(a => <option key={a.id} value={a.id}>{a.acupoint_code} - {a.acupoint_name}</option>)}
                  </select>
                  <Button type="button" onClick={handleAddPointToProto} disabled={!pointToAdd}>Thêm</Button>
               </div>
               
               <div className="space-y-2 bg-gray-50 dark:bg-gray-900 p-2 rounded-md max-h-60 overflow-y-auto">
                  {protoForm.selectedPoints.length === 0 && <p className="text-center text-sm text-gray-400 py-4">Chưa có huyệt nào</p>}
                  {protoForm.selectedPoints.map((p, idx) => (
                    <div key={p.id} className="flex items-center gap-2 bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700">
                       <div className="flex flex-col">
                          <button type="button" onClick={() => handleMovePoint(idx, -1)} disabled={idx === 0} className="text-gray-400 hover:text-gray-600 disabled:opacity-30"><ArrowUp size={14} /></button>
                          <button type="button" onClick={() => handleMovePoint(idx, 1)} disabled={idx === protoForm.selectedPoints.length -1} className="text-gray-400 hover:text-gray-600 disabled:opacity-30"><ArrowDown size={14} /></button>
                       </div>
                       <div className="flex-1">
                          <p className="font-medium text-sm">{p.name}</p>
                          <input 
                            type="text" 
                            placeholder="Thủ thuật (vd: Châm tả)" 
                            className="text-xs w-full border-b border-gray-200 focus:border-blue-500 outline-none bg-transparent"
                            value={p.note}
                            onChange={(e) => {
                               const newPoints = [...protoForm.selectedPoints];
                               newPoints[idx].note = e.target.value;
                               setProtoForm({...protoForm, selectedPoints: newPoints});
                            }}
                          />
                       </div>
                       <button type="button" onClick={() => handleRemovePoint(idx)} className="text-red-400 hover:text-red-600"><X size={16} /></button>
                    </div>
                  ))}
               </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
               <Button type="button" variant="secondary" onClick={() => setIsProtoModalOpen(false)}>Hủy</Button>
               <Button type="submit">Lưu phác đồ</Button>
            </div>
         </form>
      </Modal>

      {/* Acupoint Modal */}
      <Modal isOpen={isPointModalOpen} onClose={() => setIsPointModalOpen(false)} title="Huyệt vị">
        <form onSubmit={savePoint} className="space-y-4">
           <div className="grid grid-cols-2 gap-4">
              <Input label="Mã huyệt" value={pointForm.code} onChange={e => setPointForm({...pointForm, code: e.target.value})} required />
              <Input label="Tên huyệt" value={pointForm.name} onChange={e => setPointForm({...pointForm, name: e.target.value})} required />
           </div>
           <Input label="Kinh lạc" value={pointForm.meridian} onChange={e => setPointForm({...pointForm, meridian: e.target.value})} />
           <div className="grid grid-cols-1 gap-1">
             <label className="text-sm font-medium">Mô tả vị trí</label>
             <textarea className="px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" rows={3} value={pointForm.location} onChange={e => setPointForm({...pointForm, location: e.target.value})} />
           </div>
           <div className="flex justify-end mt-4"><Button type="submit">Lưu</Button></div>
        </form>
      </Modal>
    </div>
  );
};
