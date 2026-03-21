import './FacilitySettings.css';
import { useState, useEffect } from 'react';
import { User, ShieldCheck, Bell, Users, Trash2, X, AlertCircle, Camera } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';
import { useAuth } from 'context/AuthContext';
import { userAPI, staffAPI } from 'services/api';
import toast from 'react-hot-toast';

const accentStyle = { background: 'linear-gradient(135deg,#0f766e,#0d9488)' };

const tabs = [
  { id: 'profile',   label: 'Company Profile', icon: User },
  { id: 'staff',     label: 'Staff Members',   icon: Users },
  { id: 'security',  label: 'Security',        icon: ShieldCheck },
  { id: 'notifs',    label: 'Notifications',   icon: Bell },
  { id: 'danger',    label: 'Delete Account',  icon: Trash2, danger: true },
];

const ROLES = ['cleaner','plumber','electrician','maintenance','laundry','security','other'];
const EMPTY_FORM = { firstName:'', lastName:'', email:'', phone:'', nic:'', role:'cleaner', status:'active', address:'', notes:'', emergencyContact:{ name:'', phone:'', relation:'' }, joinDate: new Date().toISOString().slice(0,10) };

const ERR = ({ msg }) => msg ? <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>{msg}</p> : null;

const validateStaff = (f) => {
  const e = {};
  if (!f.firstName.trim()) e.firstName = 'Required';
  else if (f.firstName.trim().length < 2) e.firstName = 'Min 2 characters';
  if (!f.lastName.trim()) e.lastName = 'Required';
  if (!f.email.trim()) e.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Invalid email';
  if (!f.phone.trim()) e.phone = 'Required';
  else if (!/^[\d\s\+\-]{7,15}$/.test(f.phone)) e.phone = 'Invalid phone';
  if (!f.nic.trim()) e.nic = 'NIC is required';
  else if (f.nic.trim().length < 9) e.nic = 'Min 9 characters';
  if (f.address.trim() && f.address.trim().length < 10) e.address = 'Enter full address (min 10 chars)';
  return e;
};

const validateProfile = (f) => {
  const e = {};
  if (!f.firstName?.trim()) e.firstName = 'First name required';
  if (!f.lastName?.trim()) e.lastName = 'Last name required';
  if (!f.businessName?.trim()) e.businessName = 'Company name required';
  else if (f.businessName.trim().length < 3) e.businessName = 'Min 3 characters';
  if (f.phone && !/^[\d\s\+\-]{7,15}$/.test(f.phone)) e.phone = 'Invalid phone';
  return e;
};

export default function FacilitySettings() {
  const { user, login } = useAuth();
  const [activeTab, setActiveTab]   = useState('profile');
  const [editing, setEditing]       = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [avatarBase64, setAvatarBase64]   = useState(user?.avatar || '');
  const [form, setForm] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '', businessName: user?.businessName || '', phone: '', services: 'Maintenance, Cleaning, Laundry' });
  const [staff, setStaff]           = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [staffForm, setStaffForm]   = useState(EMPTY_FORM);
  const [staffErrors, setStaffErrors] = useState({});
  const [saving, setSaving]         = useState(false);
  const [viewMember, setViewMember] = useState(null);
  const [notifs, setNotifs] = useState({ email: true, sms: true, urgentJobs: true, staffUpdates: true, reports: false });

  useEffect(() => {
    if (activeTab === 'staff') {
      staffAPI.getAll().then(r => setStaff(r.data.data || [])).catch(() => {});
    }
  }, [activeTab]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    const reader = new FileReader();
    reader.onload = () => setAvatarBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = validateProfile(form);
    if (Object.keys(errs).length) { setProfileErrors(errs); toast.error('Please fix the errors'); return; }
    try {
      const payload = { ...form, ...(avatarBase64 ? { avatar: avatarBase64 } : {}) };
      const r = await userAPI.updateProfile(payload);
      login(r.data.data, localStorage.getItem('unistay_token'));
      toast.success('Profile updated!');
      setEditing(false);
      setProfileErrors({});
    } catch { toast.error('Failed to update profile'); }
  };

  const setS = (field, value) => {
    setStaffForm(prev => ({ ...prev, [field]: value }));
    if (staffErrors[field]) setStaffErrors(prev => { const e = {...prev}; delete e[field]; return e; });
  };
  const setEC = (field, value) => setStaffForm(prev => ({ ...prev, emergencyContact: { ...prev.emergencyContact, [field]: value } }));

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const errs = validateStaff(staffForm);
    if (Object.keys(errs).length) { setStaffErrors(errs); toast.error('Please fix the errors'); return; }
    setSaving(true);
    try {
      const r = await staffAPI.create(staffForm);
      setStaff(prev => [r.data.data, ...prev]);
      toast.success(`${staffForm.firstName} ${staffForm.lastName} added!`);
      setShowAddForm(false);
      setStaffForm(EMPTY_FORM);
      setStaffErrors({});
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add staff'); }
    finally { setSaving(false); }
  };

  const removeStaff = async (id, name) => {
    if (!window.confirm(`Remove ${name}?`)) return;
    try {
      await staffAPI.delete(id);
      setStaff(prev => prev.filter(s => s._id !== id));
      toast.success('Staff removed');
    } catch { toast.error('Failed to remove'); }
  };

  const inputCls = (field) => `input-field ${staffErrors[field] ? 'border-red-400' : ''}`;
  const profileInputCls = (field) => `input-field ${profileErrors[field] ? 'border-red-400' : ''}`;

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Account Settings</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm sticky top-4">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-xl font-bold text-sm mb-2 transition-all text-left
                  ${t.danger ? 'text-red-600 border border-red-100 bg-red-50 hover:bg-red-100' : activeTab === t.id ? 'text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                style={activeTab === t.id && !t.danger ? accentStyle : {}}>
                <t.icon className="w-5 h-5" />{t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          {/* Company Profile */}
          {activeTab === 'profile' && (
            <div className="glass-panel p-8">
              <div className="flex justify-between items-start mb-6">
                <div><h3 className="text-xl font-bold text-slate-800">Company Profile</h3><p className="text-sm text-slate-500">Your facility service provider profile.</p></div>
                <button onClick={() => setEditing(!editing)} className="text-sm text-teal-600 font-bold border border-teal-200 bg-white px-4 py-2 rounded-lg hover:bg-teal-50">{editing ? 'Cancel' : 'Edit'}</button>
              </div>
              {!editing ? (
                <div className="flex gap-8">
                  <label className="relative cursor-pointer group flex-shrink-0">
                    {avatarBase64 || user?.avatar ? (
                      <img src={avatarBase64 || user?.avatar} className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-md" alt="avatar"/>
                    ) : (
                      <div className="w-28 h-28 rounded-full flex items-center justify-center text-white text-4xl border-4 border-white shadow-md" style={accentStyle}>🔧</div>
                    )}
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Camera className="w-6 h-6 text-white"/>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange}/>
                  </label>
                  <div className="flex-1 grid grid-cols-2 gap-5">
                    {[
                      { label:'First Name', value: user?.firstName },
                      { label:'Last Name',  value: user?.lastName },
                      { label:'Company',    value: user?.businessName || form.businessName || 'CleanPro Services' },
                      { label:'Email',      value: user?.email },
                      { label:'Phone',      value: form.phone || '+94 77 000 0000' },
                      { label:'Services',   value: form.services },
                    ].map(f => (
                      <div key={f.label}><label className="block text-xs font-bold text-slate-400 uppercase mb-1">{f.label}</label><p className="font-semibold text-slate-800">{f.value}</p></div>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">First Name <span className="text-red-500">*</span></label>
                      <input className={profileInputCls('firstName')} value={form.firstName} onChange={e => { setForm({...form,firstName:e.target.value}); setProfileErrors(er=>({...er,firstName:undefined})); }}/>
                      <ERR msg={profileErrors.firstName}/>
                    </div>
                    <div>
                      <label className="input-label">Last Name <span className="text-red-500">*</span></label>
                      <input className={profileInputCls('lastName')} value={form.lastName} onChange={e => { setForm({...form,lastName:e.target.value}); setProfileErrors(er=>({...er,lastName:undefined})); }}/>
                      <ERR msg={profileErrors.lastName}/>
                    </div>
                  </div>
                  <div>
                    <label className="input-label">Company Name <span className="text-red-500">*</span></label>
                    <input className={profileInputCls('businessName')} value={form.businessName} onChange={e => { setForm({...form,businessName:e.target.value}); setProfileErrors(er=>({...er,businessName:undefined})); }}/>
                    <ERR msg={profileErrors.businessName}/>
                  </div>
                  <div>
                    <label className="input-label">Phone</label>
                    <input className={profileInputCls('phone')} value={form.phone} onChange={e => { setForm({...form,phone:e.target.value}); setProfileErrors(er=>({...er,phone:undefined})); }}/>
                    <ERR msg={profileErrors.phone}/>
                  </div>
                  <div><label className="input-label">Services Offered</label><input className="input-field" value={form.services} onChange={e => setForm({...form,services:e.target.value})}/></div>
                  <div className="flex gap-3">
                    <button type="submit" className="px-6 py-2.5 text-white rounded-lg text-sm font-bold" style={accentStyle}>Save Changes</button>
                    <button type="button" onClick={() => { setEditing(false); setProfileErrors({}); }} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Staff Members */}
          {activeTab === 'staff' && (
            <div className="glass-panel p-8">
              <div className="flex justify-between items-center mb-6">
                <div><h3 className="text-xl font-bold text-slate-800">Staff Members</h3><p className="text-sm text-slate-500">Manage your field team.</p></div>
                <button onClick={() => { setShowAddForm(true); setViewMember(null); setStaffErrors({}); }}
                  className="px-4 py-2 text-white rounded-lg text-sm font-bold" style={accentStyle}>+ Add Staff</button>
              </div>

              {/* Add Staff Form */}
              {showAddForm && (
                <div className="mb-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-slate-800">New Staff Member</h4>
                    <button onClick={() => { setShowAddForm(false); setStaffErrors({}); setStaffForm(EMPTY_FORM); }} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
                  </div>
                  <form onSubmit={handleAddStaff} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="input-label">First Name <span className="text-red-500">*</span></label>
                        <input className={inputCls('firstName')} value={staffForm.firstName} onChange={e => setS('firstName', e.target.value)} placeholder="John"/>
                        <ERR msg={staffErrors.firstName}/>
                      </div>
                      <div>
                        <label className="input-label">Last Name <span className="text-red-500">*</span></label>
                        <input className={inputCls('lastName')} value={staffForm.lastName} onChange={e => setS('lastName', e.target.value)} placeholder="Doe"/>
                        <ERR msg={staffErrors.lastName}/>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Email <span className="text-red-500">*</span></label>
                      <input type="email" className={inputCls('email')} value={staffForm.email} onChange={e => setS('email', e.target.value)} placeholder="john@example.com"/>
                      <ERR msg={staffErrors.email}/>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="input-label">Phone <span className="text-red-500">*</span></label>
                        <input className={inputCls('phone')} value={staffForm.phone} onChange={e => setS('phone', e.target.value)} placeholder="+94 77 123 4567"/>
                        <ERR msg={staffErrors.phone}/>
                      </div>
                      <div>
                        <label className="input-label">NIC / ID <span className="text-red-500">*</span></label>
                        <input className={inputCls('nic')} value={staffForm.nic} onChange={e => setS('nic', e.target.value)} placeholder="9901234567V"/>
                        <ERR msg={staffErrors.nic}/>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="input-label">Role <span className="text-red-500">*</span></label>
                        <select className="input-field" value={staffForm.role} onChange={e => setS('role', e.target.value)}>
                          {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="input-label">Status</label>
                        <select className="input-field" value={staffForm.status} onChange={e => setS('status', e.target.value)}>
                          <option value="active">Active</option>
                          <option value="on_leave">On Leave</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Join Date</label>
                      <input type="date" className="input-field" value={staffForm.joinDate} max={new Date().toISOString().slice(0,10)} onChange={e => setS('joinDate', e.target.value)}/>
                    </div>
                    <div>
                      <label className="input-label">Address</label>
                      <input className={inputCls('address')} value={staffForm.address} onChange={e => setS('address', e.target.value)} placeholder="Full address"/>
                      <ERR msg={staffErrors.address}/>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <p className="text-xs font-bold text-slate-500 mb-2">Emergency Contact</p>
                      <div className="grid grid-cols-3 gap-2">
                        <input className="input-field text-sm" placeholder="Name" value={staffForm.emergencyContact.name} onChange={e => setEC('name', e.target.value)}/>
                        <input className="input-field text-sm" placeholder="Phone" value={staffForm.emergencyContact.phone} onChange={e => setEC('phone', e.target.value)}/>
                        <input className="input-field text-sm" placeholder="Relation" value={staffForm.emergencyContact.relation} onChange={e => setEC('relation', e.target.value)}/>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Notes</label>
                      <textarea className="input-field h-16 resize-none text-sm" value={staffForm.notes} onChange={e => setS('notes', e.target.value)} placeholder="Any additional notes..." maxLength={500}/>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" disabled={saving} className="flex-1 py-2.5 text-white rounded-lg font-bold text-sm disabled:opacity-60" style={accentStyle}>
                        {saving ? 'Adding...' : 'Add Staff Member'}
                      </button>
                      <button type="button" onClick={() => { setShowAddForm(false); setStaffErrors({}); setStaffForm(EMPTY_FORM); }} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* View member detail */}
              {viewMember && (
                <div className="mb-6 p-6 bg-teal-50 rounded-xl border border-teal-100">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-bold text-slate-800">{viewMember.firstName} {viewMember.lastName}</h4>
                    <button onClick={() => setViewMember(null)} className="text-slate-400"><X className="w-5 h-5"/></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                      {label:'Email', value: viewMember.email},
                      {label:'Phone', value: viewMember.phone},
                      {label:'NIC',   value: viewMember.nic},
                      {label:'Role',  value: viewMember.role},
                      {label:'Status',value: viewMember.status?.replace('_',' ')},
                      {label:'Joined',value: viewMember.joinDate ? new Date(viewMember.joinDate).toLocaleDateString() : 'N/A'},
                      {label:'Address', value: viewMember.address || 'Not provided'},
                    ].map(r => (
                      <div key={r.label} className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-slate-400 font-bold">{r.label}</p>
                        <p className="font-semibold text-slate-800 capitalize">{r.value}</p>
                      </div>
                    ))}
                    {viewMember.emergencyContact?.name && (
                      <div className="col-span-2 bg-orange-50 p-3 rounded-lg border border-orange-100">
                        <p className="text-xs text-orange-500 font-bold mb-1">Emergency Contact</p>
                        <p className="font-bold text-slate-800">{viewMember.emergencyContact.name} · {viewMember.emergencyContact.phone} · {viewMember.emergencyContact.relation}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Staff list */}
              <div className="space-y-3">
                {staff.length === 0 && !showAddForm && (
                  <p className="text-sm text-slate-400 text-center py-8">No staff members yet. Click "+ Add Staff" to get started.</p>
                )}
                {staff.map(s => (
                  <div key={s._id} className="flex items-center gap-4 p-4 bg-white/60 rounded-xl border border-white">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0" style={accentStyle}>
                      {s.firstName?.[0]}{s.lastName?.[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-slate-800">{s.firstName} {s.lastName}</p>
                      <p className="text-xs text-slate-500 capitalize">{s.role}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${s.status==='active'?'bg-green-100 text-green-700':'bg-orange-100 text-orange-700'}`}>
                      {s.status?.replace('_',' ')}
                    </span>
                    <button onClick={() => { setViewMember(s); setShowAddForm(false); }} className="text-xs text-teal-600 hover:underline font-bold">View</button>
                    <button onClick={() => removeStaff(s._id, `${s.firstName} ${s.lastName}`)} className="text-xs text-red-500 hover:underline font-bold">Remove</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6">Change Password</h3>
              <form className="max-w-md space-y-5" onSubmit={async e => {
                e.preventDefault();
                const fd = new FormData(e.target);
                if (fd.get('new') !== fd.get('confirm')) { toast.error('Passwords do not match'); return; }
                try {
                  await userAPI.changePassword({ currentPassword: fd.get('current'), newPassword: fd.get('new') });
                  toast.success('Password updated!');
                  e.target.reset();
                } catch (err) { toast.error(err.response?.data?.message || 'Failed to update password'); }
              }}>
                <div><label className="input-label">Current Password</label><input type="password" name="current" className="input-field" required /></div>
                <div><label className="input-label">New Password</label><input type="password" name="new" className="input-field" required minLength={6}/></div>
                <div><label className="input-label">Confirm Password</label><input type="password" name="confirm" className="input-field" required /></div>
                <button type="submit" className="px-6 py-2.5 text-white rounded-lg text-sm font-bold" style={accentStyle}>Update Password</button>
              </form>
            </div>
          )}

          {activeTab === 'notifs' && (
            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6">Notification Preferences</h3>
              <div className="space-y-4 max-w-md">
                {[
                  { key:'email',        label:'Email Notifications',  desc:'Daily summaries and alerts' },
                  { key:'sms',          label:'SMS Alerts',           desc:'Urgent job notifications' },
                  { key:'urgentJobs',   label:'Urgent Job Alerts',    desc:'Immediate alert for high-priority requests' },
                  { key:'staffUpdates', label:'Staff Status Updates', desc:'When staff complete or accept jobs' },
                  { key:'reports',      label:'Weekly Reports',       desc:'Auto-send performance summary' },
                ].map(n => (
                  <div key={n.key} className="flex items-center justify-between p-4 bg-white/60 rounded-xl border border-white">
                    <div><p className="font-bold text-slate-800 text-sm">{n.label}</p><p className="text-xs text-slate-500">{n.desc}</p></div>
                    <button onClick={() => setNotifs(p => ({...p,[n.key]:!p[n.key]}))}
                      className="relative w-11 h-6 rounded-full transition-colors"
                      style={notifs[n.key] ? accentStyle : { background:'#cbd5e1' }}>
                      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${notifs[n.key]?'left-5.5 translate-x-0.5':'left-0.5'}`}/>
                    </button>
                  </div>
                ))}
                <button onClick={() => toast.success('Preferences saved!')} className="w-full py-2.5 text-white rounded-xl font-bold text-sm mt-4" style={accentStyle}>Save Preferences</button>
              </div>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold text-red-600 mb-2">Delete Account</h3>
              <p className="text-slate-500 text-sm mb-6">Permanently remove your facility provider account.</p>
              <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
                <p className="text-sm font-bold text-red-700 mb-1">⚠️ This will permanently:</p>
                <ul className="text-sm text-red-600 space-y-1 list-disc list-inside">
                  <li>Remove all staff assignments</li>
                  <li>Cancel all active service requests</li>
                  <li>Delete all job history and reports</li>
                </ul>
              </div>
              <div className="mb-4"><label className="input-label">Type <span className="font-mono font-bold text-red-600">DELETE</span> to confirm</label><input className="input-field border-red-200" placeholder="DELETE"/></div>
              <button onClick={() => toast.error('Please contact support to delete your account.')} className="px-6 py-2.5 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700">Delete My Account</button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
