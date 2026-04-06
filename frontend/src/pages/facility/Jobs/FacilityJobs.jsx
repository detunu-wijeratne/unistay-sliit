import './FacilityJobs.css';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, AlertTriangle, User } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';
import { serviceAPI, staffAPI } from 'services/api';
import toast from 'react-hot-toast';

const accentStyle = { background: 'linear-gradient(135deg,#0f766e,#0d9488)' };
const PRIORITY_BADGE = { urgent:'badge-red', high:'badge-red', medium:'badge-orange', low:'badge-green', normal:'badge-blue' };
const TYPE_STYLE = { maintenance:'text-orange-600 bg-orange-50', cleaning:'text-blue-600 bg-blue-50', laundry:'text-purple-600 bg-purple-50' };

export default function FacilityJobs() {
  const [dateOffset, setDateOffset] = useState(0);
  const [requests, setRequests]     = useState([]);
  const [staff, setStaff]           = useState([]);
  const [assigning, setAssigning]   = useState(null);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [loading, setLoading]       = useState(true);

  const today = new Date().toISOString().slice(0,10);
  const date  = new Date(); date.setDate(date.getDate() + dateOffset);
  const dateStr = date.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });

  const goBack = () => {
    const prev = new Date(); prev.setDate(prev.getDate() + dateOffset - 1);
    if (prev.toISOString().slice(0,10) >= today) setDateOffset(d => d-1);
    else toast.error('Cannot go to past dates');
  };

  useEffect(() => {
    Promise.all([serviceAPI.getAll(), staffAPI.getAll()])
      .then(([svcRes, staffRes]) => {
        setRequests(svcRes.data.data || []);
        setStaff((staffRes.data.data||[]).filter(s => s.status==='active'));
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const unassigned = requests.filter(r => r.status==='pending');
  const assigned   = requests.filter(r => r.status==='assigned'||r.status==='in_progress');

  const handleAssign = async (req) => {
    if (!selectedStaff) { toast.error('Please select a staff member'); return; }
    try {
      await serviceAPI.update(req._id, { status:'assigned', assignedTo: selectedStaff });
      setRequests(prev => prev.map(r => r._id===req._id ? {...r, status:'assigned'} : r));
      const s = staff.find(s => s._id===selectedStaff);
      toast.success(`Assigned to ${s?.firstName||'staff'}`);
      setAssigning(null); setSelectedStaff('');
    } catch { toast.error('Failed to assign'); }
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="facility-jobs-bg">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Daily Schedule</h1>
          <p className="text-slate-900 mt-1">Assign and track service requests.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button onClick={goBack} className="p-2 hover:bg-slate-50 rounded-lg"><ChevronLeft className="w-5 h-5 text-slate-500"/></button>
          <div className="flex items-center gap-2 px-2"><Calendar className="w-4 h-4 text-teal-600"/><span className="text-sm font-bold text-slate-800">{dateStr}</span></div>
          <button onClick={() => setDateOffset(d => d+1)} className="p-2 hover:bg-slate-50 rounded-lg"><ChevronRight className="w-5 h-5 text-slate-500"/></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Unassigned — real data */}
        <div className="glass-panel overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white/50">
            <h3 className="font-bold text-slate-800">Unassigned Jobs</h3>
            <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-full">{unassigned.length} pending</span>
          </div>
          {loading ? <div className="p-8 text-center text-slate-400">Loading...</div>
          : unassigned.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-30"/>
              <p className="font-semibold">No unassigned jobs</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {unassigned.map(req => (
                <div key={req._id} className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${TYPE_STYLE[req.type]||'bg-slate-100 text-slate-600'}`}>{req.type}</span>
                        <span className={`badge ${PRIORITY_BADGE[req.priority]}`}>{req.priority}</span>
                      </div>
                      <p className="font-bold text-slate-900">{req.title}</p>
                      <p className="text-xs text-slate-500">{req.student?.firstName} {req.student?.lastName}</p>
                    </div>
                  </div>
                  {assigning?._id === req._id ? (
                    <div className="flex gap-2 mt-2">
                      <select className="flex-1 input-field py-2 text-sm" value={selectedStaff} onChange={e => setSelectedStaff(e.target.value)}>
                        <option value="">Select staff...</option>
                        {staff.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.role})</option>)}
                      </select>
                      <button onClick={() => handleAssign(req)} className="px-3 py-2 text-white text-xs font-bold rounded-lg" style={accentStyle}>Assign</button>
                      <button onClick={() => { setAssigning(null); setSelectedStaff(''); }} className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setAssigning(req)} className="w-full py-2 text-xs font-bold text-white rounded-lg mt-1 hover:opacity-90 transition" style={accentStyle}>
                      <User className="w-3.5 h-3.5 inline mr-1"/> Assign Staff
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* In Progress */}
        <div className="glass-panel overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white/50">
            <h3 className="font-bold text-slate-800">In Progress</h3>
            <span className="text-xs font-bold bg-teal-100 text-teal-700 px-2 py-1 rounded-full">{assigned.length} active</span>
          </div>
          {assigned.length === 0 ? (
            <div className="p-8 text-center text-slate-400"><p className="font-semibold">No active jobs</p></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {assigned.map(req => (
                <div key={req._id} className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${TYPE_STYLE[req.type]||'bg-slate-100 text-slate-600'}`}>{req.type}</span>
                    <span className={`badge ${PRIORITY_BADGE[req.priority]}`}>{req.priority}</span>
                    <span className="badge badge-blue capitalize">{req.status.replace('_',' ')}</span>
                  </div>
                  <p className="font-bold text-slate-900">{req.title}</p>
                  <p className="text-xs text-slate-500">{req.student?.firstName} {req.student?.lastName}</p>
                  <button onClick={async () => {
                    await serviceAPI.update(req._id, { status:'completed' });
                    setRequests(prev => prev.map(r => r._id===req._id ? {...r,status:'completed'} : r));
                    toast.success('Job marked as completed');
                  }} className="w-full py-2 text-xs font-bold bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition mt-3">
                    Mark Complete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </DashboardLayout>
  );
}
