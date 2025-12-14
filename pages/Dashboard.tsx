import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Card } from '../components/UI';
import { db } from '../services/db';
import { Users, ClipboardList, Activity, ArrowUpRight } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const StatCard: React.FC<{ title: string, value: string | number, icon: React.ReactNode, trend?: string, color: string }> = ({ title, value, icon, trend, color }) => (
  <Card className="flex items-center p-4">
    <div className={`p-3 rounded-full ${color} text-white mr-4`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
      {trend && <p className="text-xs text-green-600 flex items-center mt-1"><ArrowUpRight className="h-3 w-3 mr-1" /> {trend}</p>}
    </div>
  </Card>
);

export const Dashboard: React.FC = () => {
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days'>('30days');

  // Fetch Data Live
  const visits = db.getVisits();
  const patients = db.getPatients();
  const diseases = db.getDiseases();
  const methods = db.getMethods();

  // Compute Stats
  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const todayVisits = visits.filter(v => new Date(v.visit_date).toDateString() === today).length;
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7DaysVisits = visits.filter(v => new Date(v.visit_date) >= sevenDaysAgo).length;

    return {
      totalPatients: patients.length,
      todayVisits,
      last7DaysVisits,
    };
  }, [visits, patients]);

  // Chart Data: Visits Trend
  const visitTrendData = useMemo(() => {
    const days = dateRange === '7days' ? 7 : 30;
    const data: any[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = visits.filter(v => v.visit_date.startsWith(dateStr)).length;
      data.push({ date: `${d.getDate()}/${d.getMonth() + 1}`, count });
    }
    return data;
  }, [visits, dateRange]);

  // Chart Data: Top Diseases
  const diseaseData = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach(v => {
      if (v.disease_id) {
        const dName = diseases.find(d => d.id === v.disease_id)?.disease_name || 'Khác';
        counts[dName] = (counts[dName] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [visits, diseases]);

  // Chart Data: Methods
  const methodData = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach(v => {
      if (v.treatment_method_id) {
        const mName = methods.find(m => m.id === v.treatment_method_id)?.method_name || 'Khác';
        counts[mName] = (counts[mName] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [visits, methods]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Tổng quan</h2>
        <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
          {[
            { id: 'today', label: 'Hôm nay' },
            { id: '7days', label: '7 ngày' },
            { id: '30days', label: '30 ngày' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setDateRange(opt.id as any)}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                dateRange === opt.id 
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300' 
                  : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Lượt khám hôm nay" 
          value={stats.todayVisits} 
          icon={<ClipboardList size={24} />} 
          color="bg-blue-500"
        />
        <StatCard 
          title="Tổng bệnh nhân" 
          value={stats.totalPatients} 
          icon={<Users size={24} />} 
          color="bg-green-500"
          trend="+12% tháng này"
        />
        <StatCard 
          title="Lượt khám 7 ngày qua" 
          value={stats.last7DaysVisits} 
          icon={<Activity size={24} />} 
          color="bg-purple-500"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="min-h-[300px]">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Xu hướng lượt khám</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visitTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                />
                <Line type="monotone" dataKey="count" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-h-[300px]">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Top bệnh phổ biến</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diseaseData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                <YAxis dataKey="name" type="category" width={100} stroke="#9ca3af" fontSize={12} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card className="min-h-[300px]">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Phân bố phương pháp điều trị</h3>
          <div className="h-64 flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {methodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        {/* Quick Actions / Recent Activity Placeholder */}
        <Card className="min-h-[300px]">
           <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Hoạt động gần đây</h3>
           <div className="space-y-4">
             {visits.slice(0, 4).map(v => {
               const p = patients.find(p => p.id === v.patient_id);
               return (
                 <div key={v.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                   <div>
                     <p className="font-medium text-gray-900 dark:text-white">{p?.full_name || 'Unknown'}</p>
                     <p className="text-xs text-gray-500">{new Date(v.visit_date).toLocaleDateString('vi-VN')} - {v.diagnosis_text}</p>
                   </div>
                   <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full">
                     Hoàn thành
                   </span>
                 </div>
               );
             })}
           </div>
        </Card>
      </div>
    </div>
  );
};
