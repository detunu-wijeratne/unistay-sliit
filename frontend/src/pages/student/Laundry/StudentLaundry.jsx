import './StudentLaundry.css';
import { useState, useEffect } from 'react';
import { LayoutDashboard, BookOpen, Utensils, CreditCard, Sparkles, Shirt, Wrench, MessageSquare, Settings, Check } from 'lucide-react';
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

const serviceOptions = [
  { id:'wash_fold', label:'Wash & Fold',  desc:'Machine washed + neatly folded',    price:'LKR 500/kg' },
  { id:'wash_iron', label:'Wash & Iron',  desc:'Washed + pressed & hung',           price:'LKR 800/kg' },
  { id:'dry_clean', label:'Dry Clean',    desc:'Premium care for delicates',         price:'LKR 1,200/item' },
];

const statusBadge = { delivered:'badge-green', processing:'badge-orange', scheduled:'badge-blue', pickedup:'badge-blue', cancelled:'badge-red', pending:'badge-orange', completed:'badge-green' };

const TODAY = new Date().toISOString().slice(0,10);

export default function StudentLaundry() {
  const [selected, setSelected]   = useState('wash_fold');
  const [form, setForm]           = useState({ pickupDate:'', pickupTime:'', weight:'', notes:'' });
  const [loading, setLoading]     = useState(false);
  const [errors, setErrors]       = useState({});
  const [history, setHistory]     = useState([]);

  useEffect(() => {
    serviceAPI.getMy()
      .then(r => setHistory((r.data.data || []).filter(s => s.type === 'laundry')))
      .catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!form.pickupDate) e.pickupDate = 'Please select a pickup date';
    else if (form.pickupDate < TODAY) e.pickupDate = 'Cannot select a past date';
    if (!form.pickupTime) e.pickupTime = 'Please select a time';
    if (!form.weight || Number(form.weight) <= 0) e.weight = 'Enter weight in kg';
    else if (Number(form.weight) > 50) e.weight = 'Max 50kg per request';
    if (form.notes.length > 500) e.notes = 'Max 500 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const typeLabel = serviceOptions.find(s => s.id === selected)?.label || selected;
      const r = await serviceAPI.create({
        type: 'laundry',
        title: typeLabel,
        description: `Weight: ${form.weight}kg. ${form.notes}`,
        scheduledFor: `${form.pickupDate}T${form.pickupTime}`,
      });
      setHistory(prev => [r.data.data, ...prev]);
      toast.success('Laundry pickup scheduled!');
      setForm({ pickupDate:'', pickupTime:'', weight:'', notes:'' });
      setErrors({});
    } catch {
      toast.error('Failed to schedule. Please try again.');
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
          <div className="p-2 bg-blue-600 rounded-lg shadow-md"><Shirt className="w-6 h-6 text-white"/></div>
          Laundry Service
        </h1>
        <p className="text-white mt-2 ml-1">Schedule laundry pickup at your convenience.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-2 glass-panel p-8">
          <h3 className="text-xl font-bold text-slate-800 mb-6 border-b border-slate-200 pb-4">Schedule Pickup</h3>
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Service type */}
            <div>
              <label className="input-label mb-3 block">Select Service Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {serviceOptions.map(s => (
                  <div key={s.id} onClick={() => setSelected(s.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition ${selected===s.id?'border-blue-600 bg-blue-50':'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-slate-800 text-sm">{s.label}</span>
                      {selected===s.id && <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0"><Check className="w-3 h-3 text-white"/></div>}
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{s.desc}</p>
                    <p className="text-sm font-extrabold text-blue-600">{s.price}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Pickup Date <span className="text-red-500">*</span></label>
                <input type="date"
                  className={`input-field ${errors.pickupDate ? 'border-red-400' : ''}`}
                  min={TODAY}
                  value={form.pickupDate}
                  onChange={e => { setForm({...form, pickupDate: e.target.value}); setErrors(er => ({...er, pickupDate: undefined})); }}
                  required />
                {errors.pickupDate && <p className="text-xs text-red-500 mt-1">{errors.pickupDate}</p>}
              </div>
              <div>
                <label className="input-label">Pickup Time <span className="text-red-500">*</span></label>
                <select
                  className={`input-field ${errors.pickupTime ? 'border-red-400' : ''}`}
                  value={form.pickupTime}
                  onChange={e => { setForm({...form, pickupTime: e.target.value}); setErrors(er => ({...er, pickupTime: undefined})); }}
                  required>
                  <option value="">Select slot...</option>
                  <option value="08:00">8:00 AM – 10:00 AM</option>
                  <option value="10:00">10:00 AM – 12:00 PM</option>
                  <option value="13:00">1:00 PM – 3:00 PM</option>
                  <option value="15:00">3:00 PM – 5:00 PM</option>
                </select>
                {errors.pickupTime && <p className="text-xs text-red-500 mt-1">{errors.pickupTime}</p>}
              </div>
            </div>

            {/* Weight */}
            <div>
              <label className="input-label">Estimated Weight (kg) <span className="text-red-500">*</span></label>
              <input type="number"
                className={`input-field ${errors.weight ? 'border-red-400' : ''}`}
                placeholder="e.g. 3"
                min="0.5" max="50" step="0.5"
                value={form.weight}
                onChange={e => { setForm({...form, weight: e.target.value}); setErrors(er => ({...er, weight: undefined})); }}/>
              {errors.weight && <p className="text-xs text-red-500 mt-1">{errors.weight}</p>}
            </div>

            {/* Notes */}
            <div>
              <label className="input-label">Special Instructions (Optional)</label>
              <textarea
                className={`input-field h-24 resize-none ${errors.notes ? 'border-red-400' : ''}`}
                placeholder="e.g. Handle with care, no fabric softener..."
                value={form.notes}
                onChange={e => { setForm({...form, notes: e.target.value}); setErrors(er => ({...er, notes: undefined})); }}
                maxLength={500}/>
              <div className="flex justify-between mt-1">
                {errors.notes && <p className="text-xs text-red-500">{errors.notes}</p>}
                <span className="text-xs text-slate-400 ml-auto">{form.notes.length}/500</span>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 btn-primary text-white rounded-xl font-bold disabled:opacity-60">
              {loading ? 'Scheduling...' : 'Schedule Laundry Pickup'}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="glass-panel p-6">
          <h3 className="font-bold text-lg text-slate-800 mb-5">Order History</h3>
          <div className="space-y-3">
            {history.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No laundry orders yet.</p>
            )}
            {history.map(h => (
              <div key={h._id} className="p-4 bg-white/60 rounded-xl border border-white">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-bold text-slate-800 text-sm">{h.title}</p>
                  <span className={`badge ${statusBadge[h.status] || 'badge-blue'}`}>{h.status?.replace('_',' ')}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {h.scheduledFor ? new Date(h.scheduledFor).toLocaleDateString() : new Date(h.createdAt).toLocaleDateString()}
                </p>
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
