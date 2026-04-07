import './StudentMaintenance.css';
import { useState, useEffect } from 'react';
import { LayoutDashboard, BookOpen, Utensils, CreditCard, Sparkles, Shirt, Wrench, MessageSquare, Settings, Hammer } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { serviceAPI } from 'services/api';
import toast from 'react-hot-toast';
import dash from 'assets/icons/pdash.png';
import booking from 'assets/icons/bookings.png';
import orders from 'assets/icons/orders.png';
import payment from 'assets/icons/ppayment.png';
import cleaning from 'assets/icons/cleaning.png';
import laundry from 'assets/icons/laundry.png';
import maintain from 'assets/icons/maintain.png';
import message from 'assets/icons/pmessage.png';
import setting from 'assets/icons/psettings.png';


const navItems = [
  { to: '/student/dashboard', label: 'Dashboard', icon: dash },
  { to: '/student/booking', label: 'My Booking', icon: booking },
  { to: '/student/meals', label: 'Meal Orders', icon: orders },
  { to: '/student/payments', label: 'Payments', icon: payment },
  { to: '/student/cleaning', label: 'Cleaning', icon: cleaning },
  { to: '/student/laundry', label: 'Laundry', icon: laundry },
  { to: '/student/maintenance', label: 'Maintenance', icon: maintain },
  { to: '/student/messages', label: 'Messages', icon: message },
  { to: '/student/settings', label: 'Settings', icon: setting },
];

const statusBadge = { pending:'badge-slate', assigned:'badge-blue', in_progress:'badge-orange', completed:'badge-green', cancelled:'badge-red' };
const priorityBadge = { low:'badge-green', medium:'badge-orange', high:'badge-red', urgent:'bg-red-600 text-white' };

export default function StudentMaintenance() {
  const [form, setForm] = useState({ title:'', category:'', priority:'medium', description:'' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});
  const [history, setHistory] = useState([]);

  useEffect(() => {
    serviceAPI.getMy()
      .then(r => setHistory((r.data.data || []).filter(s => s.type === 'maintenance')))
      .catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.trim().length < 5) e.title = 'Min 5 characters';
    if (!form.category) e.category = 'Please select a category';
    if (!form.description.trim()) e.description = 'Description is required';
    else if (form.description.trim().length < 10) e.description = 'Min 10 characters';
    else if (form.description.trim().length > 1000) e.description = 'Max 1000 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const r = await serviceAPI.create({ ...form, type:'maintenance' });
      setHistory(prev => [r.data.data, ...prev]);
      toast.success('Maintenance request submitted!');
      setForm({ title:'', category:'', priority:'medium', description:'' });
      setErrors({});
    } catch {
      toast.error('Failed to submit. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="blue">
        <div className="student-dashboard-bg">

        <video
          className="dashboard-video-bg"
          autoPlay
          loop
          muted
          playsInline
    >
      <source src={require('assets/landlord-house-key.mp4')} type="video/mp4" />
    </video>
    <div className="dashboard-content">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg shadow-md"><Hammer className="w-6 h-6 text-white"/></div>
          Maintenance Request
        </h1>
        <p className="text-white mt-2 ml-1">Report issues and request repairs for your room.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-2 glass-panel p-8">
          <h3 className="text-xl font-bold text-slate-800 mb-6 border-b border-slate-200 pb-4">Submit Request</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="input-label">Issue Title <span className="text-red-500">*</span></label>
              <input className={`input-field ${errors.title?'border-red-400':''}`}
                placeholder="e.g. Leaking tap, broken light switch"
                value={form.title} onChange={e => { setForm({...form,title:e.target.value}); setErrors(er=>({...er,title:undefined})); }}/>
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Category <span className="text-red-500">*</span></label>
                <select className={`input-field ${errors.category?'border-red-400':''}`}
                  value={form.category} onChange={e => { setForm({...form,category:e.target.value}); setErrors(er=>({...er,category:undefined})); }}>
                  <option value="">Select category...</option>
                  <option>Plumbing</option>
                  <option>Electrical</option>
                  <option>Furniture / Fittings</option>
                  <option>AC / Ventilation</option>
                  <option>Pest Control</option>
                  <option>Other</option>
                </select>
                {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
              </div>
              <div>
                <label className="input-label">Priority</label>
                <select className="input-field" value={form.priority} onChange={e => setForm({...form,priority:e.target.value})}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="input-label">Description <span className="text-red-500">*</span></label>
              <textarea className={`input-field h-28 resize-none ${errors.description?'border-red-400':''}`}
                placeholder="Describe the issue in detail — when it started, location in room, severity..."
                value={form.description} onChange={e => { setForm({...form,description:e.target.value}); setErrors(er=>({...er,description:undefined})); }}
                maxLength={1000}/>
              <div className="flex justify-between mt-1">
                {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
                <span className="text-xs text-slate-400 ml-auto">{form.description.length}/1000</span>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 btn-primary text-white rounded-xl font-bold disabled:opacity-60">
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="glass-panel p-6">
          <h3 className="font-bold text-lg text-slate-800 mb-5">My Requests</h3>
          <div className="space-y-4">
            {history.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No maintenance requests yet.</p>
            )}
            {history.map(h => (
              <div key={h._id} className="p-4 bg-white/60 rounded-xl border border-white">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-bold text-slate-800 text-sm">{h.title}</p>
                  <span className={`badge ${statusBadge[h.status]||'badge-blue'}`}>{h.status?.replace('_',' ')}</span>
                </div>
                <p className="text-xs text-slate-500">{h.description?.slice(0,60)}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(h.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
      </div>
    </DashboardLayout>
  );
}
