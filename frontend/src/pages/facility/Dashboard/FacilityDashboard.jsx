import './FacilityDashboard.css';
import { useState, useEffect } from 'react';
import {
  Inbox,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ZapOff,
  SprayCan,
  Wrench,
  UserPlus,
  Calendar
} from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';
import { useNavigate } from 'react-router-dom';
import { serviceAPI, staffAPI } from 'services/api';

const accentStyle = { background: 'linear-gradient(135deg,#0f766e,#0d9488)' };
const PRIORITY_BADGE = {
  high: 'badge-red',
  urgent: 'badge-red',
  medium: 'badge-orange',
  normal: 'badge-blue',
  low: 'badge-green'
};
const STATUS_COLOR = {
  pending: 'text-orange-600',
  in_progress: 'text-teal-600',
  completed: 'text-slate-400',
  assigned: 'text-blue-600'
};

export default function FacilityDashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [staffCount, setStaffCount] = useState(0);

  useEffect(() => {
    serviceAPI.getAll()
      .then(r => setRequests(r.data.data || []))
      .catch(() => {});

    staffAPI.getAll()
      .then(r => setStaffCount((r.data.data || []).filter(s => s.status === 'active').length))
      .catch(() => {});
  }, []);

  const urgent = requests.filter(
    r =>
      (r.priority === 'urgent' || r.priority === 'high') &&
      r.status !== 'completed' &&
      r.status !== 'cancelled'
  );

  const pending = requests.filter(r => r.status === 'pending');
  const inProgress = requests.filter(r => r.status === 'in_progress' || r.status === 'assigned');
  const completed = requests.filter(r => r.status === 'completed');

  const recentJobs = [...requests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="facility-dashboard-bg">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900">Operations Overview</h1>
          <div className="px-3 py-1.5 bg-teal-100 text-teal-800 rounded-full text-xs font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            {staffCount} Active Staff
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {[
            {
              iconEl: <Inbox className="w-5 h-5" />,
              bg: 'bg-blue-100 text-blue-600',
              value: requests.length,
              label: 'Total Requests'
            },
            {
              iconEl: <Clock className="w-5 h-5" />,
              bg: 'bg-orange-100 text-orange-600',
              value: pending.length,
              label: 'Pending'
            },
            {
              iconEl: <UserCheck className="w-5 h-5" />,
              bg: 'bg-purple-100 text-purple-600',
              value: inProgress.length,
              label: 'In Progress'
            },
            {
              iconEl: <CheckCircle2 className="w-5 h-5" />,
              bg: 'bg-green-100 text-green-600',
              value: completed.length,
              label: 'Completed'
            },
            {
              iconEl: <AlertTriangle className="w-5 h-5" />,
              bg: 'bg-red-100 text-red-600',
              value: urgent.length,
              label: 'Urgent',
              urgent: true
            },
          ].map((s, i) => (
            <div
              key={i}
              className={`glass-panel stat-card p-5 ${s.urgent ? 'urgent-card bg-red-50/80 border border-red-100' : ''}`}
            >
              <div className={`p-2 rounded-lg w-fit mb-2 ${s.bg}`}>{s.iconEl}</div>
              <div className={`text-2xl font-bold ${s.urgent ? 'text-red-600' : 'text-slate-800'}`}>
                {s.value}
              </div>
              <p className={`text-xs font-bold ${s.urgent ? 'text-red-500' : 'text-slate-500'}`}>
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Priority Alerts */}
          <div className="lg:col-span-2 glass-panel p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Priority Alerts</h3>

            {urgent.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-green-400" />
                <p className="font-semibold text-green-600">No urgent requests right now</p>
              </div>
            ) : (
              <div className="space-y-3">
                {urgent.slice(0, 5).map(req => (
                  <div
                    key={req._id}
                    className="alert-strip p-4 rounded-r-xl flex items-center justify-between shadow-sm"
                    style={{
                      borderLeftColor: req.priority === 'urgent' ? '#ef4444' : '#f97316',
                      backgroundColor: req.priority === 'urgent' ? '#fef2f2cc' : '#fff7edcc'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2 rounded-full shadow-sm">
                        {req.type === 'maintenance' ? (
                          <Wrench className="w-5 h-5 text-orange-500" />
                        ) : req.type === 'cleaning' ? (
                          <SprayCan className="w-5 h-5 text-blue-500" />
                        ) : (
                          <ZapOff className="w-5 h-5 text-red-500" />
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{req.title}</h4>
                        <p className="text-xs text-slate-500">
                          {req.student?.firstName} {req.student?.lastName} ·{' '}
                          <span className="capitalize font-semibold">{req.priority}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate('/facility/requests')}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg flex-shrink-0 ml-4 bg-white border border-red-200 text-red-600 hover:bg-red-50 transition"
                    >
                      Action Required
                    </button>
                  </div>
                ))}

                {urgent.length > 5 && (
                  <button
                    onClick={() => navigate('/facility/requests')}
                    className="w-full text-sm text-teal-600 font-bold text-center py-2 hover:underline"
                  >
                    +{urgent.length - 5} more urgent requests
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quick workflow */}
          <div className="glass-panel p-6 flex flex-col gap-4 justify-center">
            <h3 className="text-lg font-bold text-slate-800">Quick Workflow</h3>

            <button
              onClick={() => navigate('/facility/requests')}
              className="w-full py-4 text-white rounded-xl font-bold shadow-md flex items-center justify-center gap-3 transition hover:opacity-90"
              style={accentStyle}
            >
              <Inbox className="w-5 h-5" /> View Requests
            </button>

            <button
              onClick={() => navigate('/facility/settings')}
              className="w-full py-4 bg-white/80 border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition flex items-center justify-center gap-3"
            >
              <UserPlus className="w-5 h-5 text-slate-500" /> Manage Staff
            </button>

            <button
              onClick={() => navigate('/facility/jobs')}
              className="w-full py-4 bg-blue-50/80 border border-blue-100 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition flex items-center justify-center gap-3"
            >
              <Calendar className="w-5 h-5" /> Job Schedule
            </button>
          </div>
        </div>

        {/* Job Monitor */}
        <div className="glass-panel overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white/40">
            <h3 className="font-bold text-lg text-slate-800">Job Monitor</h3>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/50 text-xs text-slate-400 uppercase">
                <tr>
                  {['Type', 'Title', 'Student', 'Priority', 'Status', 'Action'].map(h => (
                    <th
                      key={h}
                      className={`px-5 py-3 font-bold text-left ${h === 'Action' ? 'text-right' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No service requests yet
                    </td>
                  </tr>
                ) : (
                  recentJobs.map(j => (
                    <tr
                      key={j._id}
                      className={`hover:bg-white/40 transition ${j.status === 'completed' ? 'opacity-60' : ''}`}
                    >
                      <td className="px-5 py-4">
                        <span className="capitalize text-xs font-bold bg-slate-100/80 text-slate-600 px-2 py-1 rounded">
                          {j.type}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-700">{j.title}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {j.student?.firstName} {j.student?.lastName}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge ${PRIORITY_BADGE[j.priority] || 'badge-blue'}`}>
                          {j.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold capitalize ${STATUS_COLOR[j.status] || 'text-slate-500'}`}>
                          {j.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => navigate('/facility/requests')}
                          className="text-xs font-bold text-teal-600 hover:underline"
                        >
                          {j.status === 'pending'
                            ? 'Handle'
                            : j.status === 'in_progress' || j.status === 'assigned'
                            ? 'Track'
                            : 'View'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}