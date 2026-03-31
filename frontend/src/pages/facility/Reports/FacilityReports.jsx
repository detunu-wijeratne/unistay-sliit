import './FacilityReports.css';
import { useState, useEffect } from 'react';
import { CheckCircle2, Clock, TrendingUp, Download, X, BarChart3, Star } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';
import { serviceAPI } from 'services/api';
import toast from 'react-hot-toast';

const accentStyle = { background: 'linear-gradient(135deg,#0f766e,#0d9488)' };

export default function FacilityReports() {
  const [requests, setRequests]       = useState([]);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    serviceAPI.getAll().then(r => setRequests(r.data.data || [])).catch(() => {});
  }, []);

  const total     = requests.length || 1;
  const completed = requests.filter(r => r.status==='completed').length;
  const pending   = requests.filter(r => r.status==='pending').length;
  const active    = requests.filter(r => r.status==='in_progress'||r.status==='assigned').length;

  const byType = { cleaning:0, maintenance:0, laundry:0 };
  const byStatus = { pending:0, assigned:0, in_progress:0, completed:0, cancelled:0 };
  const byPriority = { urgent:0, high:0, medium:0, low:0 };
  requests.forEach(r => {
    if (byType[r.type]!==undefined) byType[r.type]++;
    if (byStatus[r.status]!==undefined) byStatus[r.status]++;
    if (byPriority[r.priority]!==undefined) byPriority[r.priority]++;
  });

  const typeBreakdown = [
    { name:'Cleaning',    count:byType.cleaning,    pct:Math.round(byType.cleaning/total*100),    color:'bg-blue-500' },
    { name:'Maintenance', count:byType.maintenance,  pct:Math.round(byType.maintenance/total*100), color:'bg-orange-500' },
    { name:'Laundry',     count:byType.laundry,      pct:Math.round(byType.laundry/total*100),     color:'bg-purple-500' },
  ];

  const dayMap = {0:'Sun',1:'Mon',2:'Tue',3:'Wed',4:'Thu',5:'Fri',6:'Sat'};
  const byDay  = {Sun:0,Mon:0,Tue:0,Wed:0,Thu:0,Fri:0,Sat:0};
  requests.forEach(r => { const d=dayMap[new Date(r.createdAt).getDay()]; if(d) byDay[d]++; });
  const maxDay = Math.max(...Object.values(byDay), 1);

  const Bar = ({ day, count }) => {
    const h = Math.max(8, Math.round((count/maxDay)*100));
    return (
      <div className="flex flex-col items-center gap-1 flex-1">
        <span className="text-xs font-bold text-slate-600">{count}</span>
        <div className="w-full bg-slate-100 rounded-t-lg flex items-end" style={{ height:80 }}>
          <div className="w-full rounded-t-lg transition-all" style={{ height:`${h}%`, background:'linear-gradient(180deg,#0d9488,#0f766e)' }}/>
        </div>
        <span className="text-xs text-slate-400 font-bold">{day}</span>
      </div>
    );
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Performance Report</h1>
          <p className="text-slate-500 mt-1">Service analytics for all requests.</p>
        </div>
        <button onClick={() => toast.success('Report downloaded!')}
          className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 shadow-sm text-sm flex items-center gap-2">
          <Download className="w-4 h-4"/> Download
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { icon:<CheckCircle2 className="w-5 h-5"/>, bg:'bg-green-100 text-green-600',  value: completed,                              label:'Completed' },
          { icon:<Clock className="w-5 h-5"/>,        bg:'bg-blue-100 text-blue-600',    value: pending,                                label:'Pending' },
          { icon:<TrendingUp className="w-5 h-5"/>,   bg:'bg-orange-100 text-orange-600',value: active,                                 label:'In Progress' },
          { icon:<Star className="w-5 h-5"/>,         bg:'bg-teal-100 text-teal-600',    value: `${Math.round(completed/total*100)}%`,   label:'Completion Rate' },
        ].map((s,i) => (
          <div key={i} className="glass-panel p-5">
            <div className={`p-2 rounded-lg w-fit mb-2 ${s.bg}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-slate-800">{s.value}</div>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Bar chart */}
        <div className="glass-panel p-6">
          <h3 className="font-bold text-slate-800 mb-4">Requests by Day</h3>
          <div className="flex items-end gap-2 h-28">
            {Object.entries(byDay).map(([day, count]) => <Bar key={day} day={day} count={count}/>)}
          </div>
        </div>

        {/* Service breakdown */}
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800">Service Breakdown</h3>
            <button onClick={() => setShowAnalytics(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition" style={accentStyle}>
              <BarChart3 className="w-3.5 h-3.5"/> Full Analytics
            </button>
          </div>
          <div className="space-y-4">
            {typeBreakdown.map(t => (
              <div key={t.name}>
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span className="text-slate-700">{t.name}</span>
                  <span className="text-slate-500">{t.count} · {t.pct}%</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full">
                  <div className={`h-2.5 ${t.color} rounded-full`} style={{ width:`${t.pct}%` }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Analytics Modal */}
      {showAnalytics && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => setShowAnalytics(false)}/>
          <div className="fixed inset-4 md:inset-10 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Full Service Analytics</h2>
                <p className="text-sm text-slate-500">{total-1} total requests</p>
              </div>
              <button onClick={() => setShowAnalytics(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500"><X className="w-5 h-5"/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* By Type */}
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Service Type</h4>
                <div className="space-y-4">
                  {typeBreakdown.map(t => (
                    <div key={t.name}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-bold text-slate-700">{t.name}</span>
                        <span className="font-bold text-slate-500">{t.count}</span>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full"><div className={`h-3 ${t.color} rounded-full`} style={{ width:`${t.pct}%` }}/></div>
                      <p className="text-xs text-slate-400 mt-0.5">{t.pct}%</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* By Status */}
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Status</h4>
                <div className="space-y-3">
                  {Object.entries(byStatus).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <span className="text-sm font-semibold text-slate-700 capitalize">{status.replace('_',' ')}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold text-slate-900">{count}</span>
                        <span className="text-xs text-slate-400">{Math.round(count/total*100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* By Priority */}
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Priority</h4>
                <div className="space-y-3">
                  {[{key:'urgent',color:'bg-red-500'},{key:'high',color:'bg-orange-500'},{key:'medium',color:'bg-yellow-500'},{key:'low',color:'bg-green-500'}].map(({key,color}) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1 capitalize">
                        <span className="font-bold text-slate-700">{key}</span>
                        <span className="font-bold">{byPriority[key]}</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full">
                        <div className={`h-2.5 ${color} rounded-full`} style={{ width:`${Math.round(byPriority[key]/total*100)}%` }}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* All requests table */}
              <div className="md:col-span-3 glass-panel overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-white/50"><h4 className="font-bold text-slate-800">All Requests</h4></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-400 uppercase">
                      <tr>{['Title','Type','Student','Priority','Status','Date'].map(h => <th key={h} className="px-4 py-3 text-left font-bold">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requests.map(r => (
                        <tr key={r._id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-slate-800">{r.title}</td>
                          <td className="px-4 py-3 capitalize text-slate-600">{r.type}</td>
                          <td className="px-4 py-3 text-slate-600">{r.student?.firstName} {r.student?.lastName}</td>
                          <td className="px-4 py-3 capitalize"><span className={`badge ${r.priority==='urgent'||r.priority==='high'?'badge-red':'badge-orange'}`}>{r.priority}</span></td>
                          <td className="px-4 py-3"><span className="text-xs font-bold text-slate-600 capitalize">{r.status?.replace('_',' ')}</span></td>
                          <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
