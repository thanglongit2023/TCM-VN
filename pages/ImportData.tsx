import React, { useState } from 'react';
import { db } from '../services/db';
import { Card, Button, Select } from '../components/UI';
import { UploadCloud, CheckCircle, AlertTriangle } from 'lucide-react';

export const ImportData: React.FC = () => {
  const [importType, setImportType] = useState('patients');
  const [textData, setTextData] = useState('');
  const [preview, setPreview] = useState<any[]>([]);
  const [status, setStatus] = useState<'idle' | 'preview' | 'success'>('idle');

  // Simple CSV parser for demonstration since we can't use xlsx lib
  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return [];
    
    // Assume header is first line
    const headers = lines[0].split(',').map(h => h.trim());
    const result = [];
    
    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i].split(',');
      if (currentLine.length === headers.length) {
        const obj: any = {};
        headers.forEach((h, index) => {
          // Map Vietnamese headers to keys if necessary, or assume keys match
          // Simplification: We assume the user pastes keys or we map by index for specific types
          let key = h;
          if (importType === 'patients') {
             // specific mapping for demo
             const map = ['patient_code', 'full_name', 'phone', 'birth_year', 'gender'];
             key = map[index] || h; 
          }
          let val: any = currentLine[index].trim();
          if (key === 'birth_year') val = parseInt(val) || 1980;
          obj[key] = val;
        });
        result.push(obj);
      }
    }
    return result;
  };

  const handlePreview = () => {
    try {
      const data = parseCSV(textData);
      setPreview(data);
      setStatus('preview');
    } catch (e) {
      alert('Lỗi định dạng');
    }
  };

  const handleImport = () => {
    if (importType === 'patients') db.importData('patients', preview);
    // Add other types mappings here
    setStatus('success');
    setTextData('');
    setPreview([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Nhập dữ liệu (Import)</h1>
      
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Chọn loại dữ liệu</label>
            <div className="w-64">
              <Select 
                options={[
                  {value: 'patients', label: 'Bệnh nhân'},
                  {value: 'diseases', label: 'Danh mục bệnh (Todo)'},
                  {value: 'acupoints', label: 'Huyệt (Todo)'}
                ]} 
                value={importType}
                onChange={e => setImportType(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
             <h3 className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-2">
               <UploadCloud size={20} /> Hướng dẫn
             </h3>
             <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
               Do hạn chế về môi trường chạy, vui lòng nhập dữ liệu dạng <strong>CSV (phân tách dấu phẩy)</strong>. 
               Bạn có thể copy từ Excel -> Save As CSV hoặc copy từ Google Sheet (Download CSV).
             </p>
             <p className="text-sm mt-2 font-mono text-gray-600 dark:text-gray-400">
               Mẫu (Bệnh nhân): MaBN, Ten, SDT, NamSinh, GioiTinh
             </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Dán dữ liệu CSV vào đây</label>
            <textarea 
               className="w-full h-40 p-3 font-mono text-sm border rounded-lg dark:bg-gray-700 dark:border-gray-600"
               placeholder="BN001, Nguyen Van A, 0909123456, 1990, Nam..."
               value={textData}
               onChange={e => { setTextData(e.target.value); setStatus('idle'); }}
            />
          </div>

          <div className="flex gap-3">
             <Button onClick={handlePreview} disabled={!textData}>Kiểm tra (Preview)</Button>
             {status === 'preview' && <Button onClick={handleImport} variant="primary">Xác nhận nhập</Button>}
          </div>

          {status === 'success' && (
            <div className="p-3 bg-green-100 text-green-800 rounded flex items-center gap-2">
              <CheckCircle size={20} /> Nhập dữ liệu thành công!
            </div>
          )}
        </div>
      </Card>

      {status === 'preview' && preview.length > 0 && (
        <Card className="overflow-hidden">
           <div className="p-4 bg-gray-50 border-b">
              <h3 className="font-bold">Xem trước ({preview.length} dòng)</h3>
           </div>
           <div className="overflow-x-auto max-h-60">
             <table className="w-full text-sm text-left">
               <thead className="bg-gray-100 text-xs uppercase">
                 <tr>
                    {Object.keys(preview[0]).map(k => <th key={k} className="px-4 py-2">{k}</th>)}
                 </tr>
               </thead>
               <tbody>
                  {preview.map((row, i) => (
                    <tr key={i} className="border-b">
                       {Object.values(row).map((v: any, j) => <td key={j} className="px-4 py-2">{v}</td>)}
                    </tr>
                  ))}
               </tbody>
             </table>
           </div>
        </Card>
      )}
    </div>
  );
};
