import './FacilitySettings.css';
import { useState, useEffect, useCallback } from 'react';
import { User, ShieldCheck, Bell, Users, Trash2, X, AlertCircle, Camera, CheckCircle2 } from 'lucide-react';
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
const EMPTY_FORM = {
  firstName:'', lastName:'', email:'', phone:'', nic:'', role:'cleaner',
  status:'active', address:'', notes:'',
  emergencyContact:{ name:'', phone:'', relation:'' },
  joinDate: new Date().toISOString().slice(0,10)
};

const sanitizeName  = v => v.replace(/[0-9]/g, '');
const sanitizePhone = v => {
  let clean = v.replace(/[^\d\+\-\s]/g, '');
  const digits = clean.replace(/\D/g, '');
  if (digits.length > 10) {
    let digitCount = 0;
    clean = clean.split('').filter(ch => {
      if (/\d/.test(ch)) { digitCount++; return digitCount <= 10; }
      return true;
    }).join('');
  }
  return clean;
};
const sanitizeNIC = v => {
  let clean = v.replace(/[^0-9Vv]/g, '');
  const hasTrailingV = /[Vv]$/.test(clean);
  clean = clean.replace(/[Vv]/g, '');
  if (hasTrailingV) clean = clean + 'V';
  if (clean.length > 10) clean = clean.slice(0, 10);
  return clean.toUpperCase();
};

const STAFF_RULES = {
  firstName:  v => !v.trim() ? 'Required' : v.trim().length < 2 ? 'Min 2 characters' : '',
  lastName:   v => !v.trim() ? 'Required' : '',
  email:      v => !v.trim() ? 'Required' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email' : '',
  phone:      v => !v.trim() ? 'Required' : v.replace(/\D/g,'').length < 7 ? 'Min 7 digits required' : '',
  nic:        v => !v.trim() ? 'NIC is required' : v.replace(/[^0-9]/g,'').length < 9 ? 'Min 9 digits' : '',
  address:    v => v.trim() && v.trim().length < 10 ? 'Enter full address (min 10 chars)' : '',
};

const PROFILE_RULES = {
  firstName:    v => !v?.trim() ? 'First name required' : '',
  lastName:     v => !v?.trim() ? 'Last name required' : '',
  businessName: v => !v?.trim() ? 'Company name required' : v.trim().length < 3 ? 'Min 3 characters' : '',
  phone:        v => v && v.replace(/\D/g,'').length > 0 && v.replace(/\D/g,'').length < 7 ? 'Min 7 digits required' : '',
};

const PASSWORD_RULES = {
  current: v => !v ? 'Current password required' : '',
  new:     v => !v ? 'New password required' : v.length < 6 ? 'Min 6 characters' : '',
  confirm: (v, all) => !v ? 'Please confirm your password' : v !== all.new ? 'Passwords do not match' : '',
};

const validateAll = (rules, values) =>
  Object.fromEntries(
    Object.entries(rules)
      .map(([k, fn]) => [k, fn(values[k], values)])
      .filter(([, msg]) => msg)
  );

const FieldMessage = ({ error, success }) => {
  if (error) return (
    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 animate-fadeIn">
      <AlertCircle className="w-3 h-3 flex-shrink-0"/>{error}
    </p>
  );
  if (success) return (
    <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 animate-fadeIn">
      <CheckCircle2 className="w-3 h-3 flex-shrink-0"/>{success}
    </p>
  );
  return null;
};

const fieldCls = (field, errors, touched, baseClass = 'input-field') => {
  if (!touched?.[field]) return baseClass;
  if (errors?.[field])   return `${baseClass} border-red-400 focus:border-red-400 focus:ring-red-100`;
  return `${baseClass} border-emerald-400 focus:border-emerald-400 focus:ring-emerald-100`;
};

function useFormValidation(initialValues, rules) {
  const [values,  setValues]  = useState(initialValues);
  const [errors,  setErrors]  = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback((name, val, allValues) => {
    const rule = rules[name];
    if (!rule) return;
    const msg = rule(val ?? allValues[name], allValues);
    setErrors(prev => ({ ...prev, [name]: msg || undefined }));
  }, [rules]);

  const handleChange = useCallback((name, value) => {
    setValues(prev => {
      const next = { ...prev, [name]: value };
      if (touched[name]) validateField(name, value, next);
      return next;
    });
  }, [touched, validateField]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name], values);
  }, [values, validateField]);

  const validateAllFields = useCallback(() => {
    const allTouched = Object.fromEntries(Object.keys(rules).map(k => [k, true]));
    setTouched(allTouched);
    const errs = validateAll(rules, values);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [rules, values]);

  const reset = useCallback((newValues) => {
    setValues(newValues ?? initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return { values, errors, touched, handleChange, handleBlur, validateAllFields, reset, setValues };
}

export default function FacilitySettings() {
  const { user, login } = useAuth();
  const [activeTab,     setActiveTab]    = useState('profile');
  const [editing,       setEditing]      = useState(false);
  // FIX 1: Initialize avatarBase64 from user context and keep it synced
  const [avatarBase64,  setAvatarBase64] = useState(user?.avatar || '');
  const [staff,         setStaff]        = useState([]);
  const [showAddForm,   setShowAddForm]  = useState(false);
  const [saving,        setSaving]       = useState(false);
  const [viewMember,    setViewMember]   = useState(null);
  const [editMember,    setEditMember]   = useState(null);
  const [editSaving,    setEditSaving]   = useState(false);
  const [removeConfirm, setRemoveConfirm] = useState(null);
  const [notifs, setNotifs] = useState({ email: true, sms: true, urgentJobs: true, staffUpdates: true, reports: false });
  const [deleteConfirm, setDeleteConfirm] = useState('');

  // FIX 2: Sync avatarBase64 whenever user context updates (e.g. after save + refresh)
  useEffect(() => {
    setAvatarBase64(user?.avatar || '');
  }, [user?.avatar]);

  // FIX 3: Initialize phone and services from user context so they persist after refresh
  const profile = useFormValidation(
    {
      firstName:    user?.firstName    || '',
      lastName:     user?.lastName     || '',
      businessName: user?.businessName || '',
      phone:        user?.phone        || '',
      services:     user?.services     || 'Maintenance, Cleaning, Laundry',
    },
    PROFILE_RULES
  );

  // FIX 4: Re-sync profile form values when user context updates (after save)
  useEffect(() => {
    profile.reset({
      firstName:    user?.firstName    || '',
      lastName:     user?.lastName     || '',
      businessName: user?.businessName || '',
      phone:        user?.phone        || '',
      services:     user?.services     || 'Maintenance, Cleaning, Laundry',
    });
  }, [user]);

  const staffFormHook = useFormValidation(EMPTY_FORM, STAFF_RULES);

  const [pwValues,  setPwValues]  = useState({ current:'', new:'', confirm:'' });
  const [pwErrors,  setPwErrors]  = useState({});
  const [pwTouched, setPwTouched] = useState({});

  const handlePwChange = (name, value) => {
    setPwValues(prev => {
      const next = { ...prev, [name]: value };
      if (pwTouched[name]) {
        const msg = PASSWORD_RULES[name](value, next);
        setPwErrors(e => ({ ...e, [name]: msg || undefined }));
        if (name === 'new' && pwTouched.confirm) {
          const confirmMsg = PASSWORD_RULES.confirm(next.confirm, next);
          setPwErrors(e => ({ ...e, confirm: confirmMsg || undefined }));
        }
      }
      return next;
    });
  };

  const handlePwBlur = (name) => {
    setPwTouched(prev => ({ ...prev, [name]: true }));
    const msg = PASSWORD_RULES[name](pwValues[name], pwValues);
    setPwErrors(e => ({ ...e, [name]: msg || undefined }));
  };

  const pwFieldCls = (name) => fieldCls(name, pwErrors, pwTouched);
  const isValid    = (err, touch, name) => touch?.[name] && !err?.[name];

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
    if (!profile.validateAllFields()) { toast.error('Please fix the errors'); return; }
    try {
      const payload = { ...profile.values, ...(avatarBase64 ? { avatar: avatarBase64 } : {}) };
      const r = await userAPI.updateProfile(payload);
      // FIX 5: login() updates context + localStorage so refresh will read correct values
      login(r.data.data, localStorage.getItem('unistay_token'));
      toast.success('Profile updated!');
      setEditing(false);
    } catch { toast.error('Failed to update profile'); }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!staffFormHook.validateAllFields()) { toast.error('Please fix the errors'); return; }
    setSaving(true);
    try {
      const r = await staffAPI.create(staffFormHook.values);
      setStaff(prev => [r.data.data, ...prev]);
      toast.success(`${staffFormHook.values.firstName} ${staffFormHook.values.lastName} added!`);
      setShowAddForm(false);
      staffFormHook.reset();
      setECErrors({});
      setECTouched({});
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add staff'); }
    finally { setSaving(false); }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwTouched({ current: true, new: true, confirm: true });
    const errs = {
      current: PASSWORD_RULES.current(pwValues.current, pwValues) || undefined,
      new:     PASSWORD_RULES.new(pwValues.new, pwValues) || undefined,
      confirm: PASSWORD_RULES.confirm(pwValues.confirm, pwValues) || undefined,
    };
    const clean = Object.fromEntries(Object.entries(errs).filter(([,v]) => v));
    setPwErrors(clean);
    if (Object.keys(clean).length) { toast.error('Please fix the errors'); return; }
    try {
      await userAPI.changePassword({ currentPassword: pwValues.current, newPassword: pwValues.new });
      toast.success('Password updated!');
      setPwValues({ current:'', new:'', confirm:'' });
      setPwTouched({});
      setPwErrors({});
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update password'); }
  };

  const removeStaff = async () => {
    if (!removeConfirm) return;
    try {
      await staffAPI.delete(removeConfirm._id);
      setStaff(prev => prev.filter(s => s._id !== removeConfirm._id));
      toast.success('Staff removed');
      setRemoveConfirm(null);
      setViewMember(null);
    } catch { toast.error('Failed to remove'); }
  };

  const setEC = (field, value) =>
    staffFormHook.setValues(prev => ({
      ...prev,
      emergencyContact: { ...prev.emergencyContact, [field]: value }
    }));

  const [ecErrors,  setECErrors]  = useState({});
  const [ecTouched, setECTouched] = useState({});

  const EC_RULES = {
    name:     v => v && /\d/.test(v) ? 'Name cannot contain numbers' : '',
    phone:    v => v && v.replace(/\D/g,'').length > 10 ? 'Max 10 digits allowed' : '',
    relation: v => v && /\d/.test(v) ? 'Relation cannot contain numbers' : '',
  };

  const validateEC = (field, value) => {
    const msg = EC_RULES[field]?.(value) || '';
    setECErrors(prev => ({ ...prev, [field]: msg || undefined }));
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="facility-settings-bg">
      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.18s ease; }
        .input-field { transition: border-color 0.15s, box-shadow 0.15s; }
      `}</style>

      <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Account Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm sticky top-4">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-xl font-bold text-sm mb-2 transition-all text-left
                  ${t.danger ? 'text-red-600 border border-red-100 bg-red-50 hover:bg-red-100' : activeTab === t.id ? 'text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                style={activeTab === t.id && !t.danger ? accentStyle : {}}>
                <t.icon className="w-5 h-5"/>{t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">

          {/* ── Company Profile ─────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="glass-panel p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Company Profile</h3>
                  <p className="text-sm text-slate-500">Your facility service provider profile.</p>
                </div>
                <button onClick={() => { setEditing(!editing); profile.reset(); }}
                  className="text-sm text-teal-600 font-bold border border-teal-200 bg-white px-4 py-2 rounded-lg hover:bg-teal-50">
                  {editing ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {!editing ? (
                <div className="flex gap-8">
                  <label className="relative cursor-pointer group flex-shrink-0">
                    {avatarBase64 ? (
                      <img src={avatarBase64} className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-md" alt="avatar"/>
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
                      { label:'First Name',  value: user?.firstName },
                      { label:'Last Name',   value: user?.lastName },
                      { label:'Company',     value: user?.businessName || profile.values.businessName || 'CleanPro Services' },
                      { label:'Email',       value: user?.email },
                      // FIX 6: Show persisted phone from user context first, fall back to form value
                      { label:'Phone',       value: user?.phone || profile.values.phone || '+94 77 000 0000' },
                      { label:'Services',    value: user?.services || profile.values.services },
                    ].map(f => (
                      <div key={f.label}>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{f.label}</label>
                        <p className="font-semibold text-slate-800">{f.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileSave} noValidate className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">First Name <span className="text-red-500">*</span></label>
                      <input className={fieldCls('firstName', profile.errors, profile.touched)}
                        value={profile.values.firstName}
                        onChange={e => profile.handleChange('firstName', sanitizeName(e.target.value))}
                        onBlur={() => profile.handleBlur('firstName')} placeholder="Jane"/>
                      <FieldMessage error={profile.touched.firstName && profile.errors.firstName} success={isValid(profile.errors, profile.touched, 'firstName') ? 'Looks good!' : ''}/>
                    </div>
                    <div>
                      <label className="input-label">Last Name <span className="text-red-500">*</span></label>
                      <input className={fieldCls('lastName', profile.errors, profile.touched)}
                        value={profile.values.lastName}
                        onChange={e => profile.handleChange('lastName', sanitizeName(e.target.value))}
                        onBlur={() => profile.handleBlur('lastName')} placeholder="Smith"/>
                      <FieldMessage error={profile.touched.lastName && profile.errors.lastName} success={isValid(profile.errors, profile.touched, 'lastName') ? 'Looks good!' : ''}/>
                    </div>
                  </div>
                  <div>
                    <label className="input-label">Company Name <span className="text-red-500">*</span></label>
                    <input className={fieldCls('businessName', profile.errors, profile.touched)}
                      value={profile.values.businessName}
                      onChange={e => profile.handleChange('businessName', e.target.value)}
                      onBlur={() => profile.handleBlur('businessName')}/>
                    <FieldMessage error={profile.touched.businessName && profile.errors.businessName} success={isValid(profile.errors, profile.touched, 'businessName') ? 'Looks good!' : ''}/>
                  </div>
                  <div>
                    <label className="input-label">Phone</label>
                    <input className={fieldCls('phone', profile.errors, profile.touched)}
                      value={profile.values.phone}
                      onChange={e => profile.handleChange('phone', sanitizePhone(e.target.value))}
                      onBlur={() => profile.handleBlur('phone')} placeholder="+94 77 000 0000" inputMode="tel"/>
                    <FieldMessage error={profile.touched.phone && profile.errors.phone} success={profile.touched.phone && !profile.errors.phone && profile.values.phone ? `${profile.values.phone.replace(/\D/g,'').length}/10 digits` : ''}/>
                  </div>
                  <div>
                    <label className="input-label">Services Offered</label>
                    <input className="input-field" value={profile.values.services} onChange={e => profile.handleChange('services', e.target.value)}/>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="px-6 py-2.5 text-white rounded-lg text-sm font-bold" style={accentStyle}>Save Changes</button>
                    <button type="button" onClick={() => { setEditing(false); profile.reset(); }} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ── Staff Members ────────────────────────────────────────── */}
          {activeTab === 'staff' && (
            <div className="glass-panel p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Staff Members</h3>
                  <p className="text-sm text-slate-500">Manage your field team.</p>
                </div>
                <button onClick={() => { setShowAddForm(true); setViewMember(null); staffFormHook.reset(); }}
                  className="px-4 py-2 text-white rounded-lg text-sm font-bold" style={accentStyle}>+ Add Staff</button>
              </div>

              {/* Add Staff Form */}
              {showAddForm && (
                <div className="mb-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-slate-800">New Staff Member</h4>
                    <button onClick={() => { setShowAddForm(false); staffFormHook.reset(); setECErrors({}); setECTouched({}); }} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
                  </div>
                  <form onSubmit={handleAddStaff} noValidate className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="input-label">First Name <span className="text-red-500">*</span></label>
                        <input className={fieldCls('firstName', staffFormHook.errors, staffFormHook.touched)}
                          value={staffFormHook.values.firstName}
                          onChange={e => staffFormHook.handleChange('firstName', sanitizeName(e.target.value))}
                          onBlur={() => staffFormHook.handleBlur('firstName')} placeholder="John"/>
                        <FieldMessage error={staffFormHook.touched.firstName && staffFormHook.errors.firstName} success={isValid(staffFormHook.errors, staffFormHook.touched, 'firstName') ? '✓' : ''}/>
                      </div>
                      <div>
                        <label className="input-label">Last Name <span className="text-red-500">*</span></label>
                        <input className={fieldCls('lastName', staffFormHook.errors, staffFormHook.touched)}
                          value={staffFormHook.values.lastName}
                          onChange={e => staffFormHook.handleChange('lastName', sanitizeName(e.target.value))}
                          onBlur={() => staffFormHook.handleBlur('lastName')} placeholder="Doe"/>
                        <FieldMessage error={staffFormHook.touched.lastName && staffFormHook.errors.lastName} success={isValid(staffFormHook.errors, staffFormHook.touched, 'lastName') ? '✓' : ''}/>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Email <span className="text-red-500">*</span></label>
                      <input type="email" className={fieldCls('email', staffFormHook.errors, staffFormHook.touched)}
                        value={staffFormHook.values.email}
                        onChange={e => staffFormHook.handleChange('email', e.target.value)}
                        onBlur={() => staffFormHook.handleBlur('email')} placeholder="john@example.com"/>
                      <FieldMessage error={staffFormHook.touched.email && staffFormHook.errors.email} success={isValid(staffFormHook.errors, staffFormHook.touched, 'email') ? 'Valid email' : ''}/>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="input-label">Phone <span className="text-red-500">*</span></label>
                        <input className={fieldCls('phone', staffFormHook.errors, staffFormHook.touched)}
                          value={staffFormHook.values.phone}
                          onChange={e => staffFormHook.handleChange('phone', sanitizePhone(e.target.value))}
                          onBlur={() => staffFormHook.handleBlur('phone')} placeholder="+94 77 123 4567" inputMode="tel"/>
                        <FieldMessage error={staffFormHook.touched.phone && staffFormHook.errors.phone} success={isValid(staffFormHook.errors, staffFormHook.touched, 'phone') ? `${staffFormHook.values.phone.replace(/\D/g,'').length}/10 digits` : ''}/>
                      </div>
                      <div>
                        <label className="input-label">NIC / ID <span className="text-red-500">*</span></label>
                        <input className={fieldCls('nic', staffFormHook.errors, staffFormHook.touched)}
                          value={staffFormHook.values.nic}
                          onChange={e => staffFormHook.handleChange('nic', sanitizeNIC(e.target.value))}
                          onBlur={() => staffFormHook.handleBlur('nic')} placeholder="990123456V" maxLength={10}/>
                        <FieldMessage error={staffFormHook.touched.nic && staffFormHook.errors.nic} success={isValid(staffFormHook.errors, staffFormHook.touched, 'nic') ? '✓ Valid NIC' : ''}/>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Role <span className="text-red-500">*</span></label>
                      <select className="input-field" value={staffFormHook.values.role} onChange={e => staffFormHook.handleChange('role', e.target.value)}>
                        {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Join Date</label>
                      <input type="date" className="input-field" value={staffFormHook.values.joinDate}
                        max={new Date().toISOString().slice(0,10)}
                        onChange={e => staffFormHook.handleChange('joinDate', e.target.value)}/>
                    </div>
                    <div>
                      <label className="input-label">Address</label>
                      <input className={fieldCls('address', staffFormHook.errors, staffFormHook.touched)}
                        value={staffFormHook.values.address}
                        onChange={e => staffFormHook.handleChange('address', e.target.value)}
                        onBlur={() => staffFormHook.handleBlur('address')} placeholder="Full address (optional)"/>
                      <FieldMessage error={staffFormHook.touched.address && staffFormHook.errors.address} success={staffFormHook.touched.address && !staffFormHook.errors.address && staffFormHook.values.address ? 'Address looks good' : ''}/>
                    </div>
                    <div className="p-4 bg-white rounded-xl border border-slate-200">
                      <p className="text-xs font-bold text-slate-500 mb-3">Emergency Contact <span className="font-normal text-slate-400">(optional)</span></p>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="input-label text-xs">Name</label>
                          <input className={`input-field text-sm ${ecTouched.name && ecErrors.name ? 'border-red-400' : ecTouched.name && !ecErrors.name && staffFormHook.values.emergencyContact.name ? 'border-emerald-400' : ''}`}
                            placeholder="Jane Doe" value={staffFormHook.values.emergencyContact.name}
                            onChange={e => { setEC('name', sanitizeName(e.target.value)); validateEC('name', sanitizeName(e.target.value)); }}
                            onBlur={() => { setECTouched(p => ({...p, name: true})); validateEC('name', staffFormHook.values.emergencyContact.name); }}/>
                          {ecTouched.name && ecErrors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>{ecErrors.name}</p>}
                          {ecTouched.name && !ecErrors.name && staffFormHook.values.emergencyContact.name && <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/>✓</p>}
                        </div>
                        <div>
                          <label className="input-label text-xs">Phone</label>
                          <input className={`input-field text-sm ${ecTouched.phone && ecErrors.phone ? 'border-red-400' : ecTouched.phone && !ecErrors.phone && staffFormHook.values.emergencyContact.phone ? 'border-emerald-400' : ''}`}
                            placeholder="+94 77 000 0000" inputMode="tel" value={staffFormHook.values.emergencyContact.phone}
                            onChange={e => { const v = sanitizePhone(e.target.value); setEC('phone', v); validateEC('phone', v); }}
                            onBlur={() => { setECTouched(p => ({...p, phone: true})); validateEC('phone', staffFormHook.values.emergencyContact.phone); }}/>
                          {ecTouched.phone && ecErrors.phone && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>{ecErrors.phone}</p>}
                          {ecTouched.phone && !ecErrors.phone && staffFormHook.values.emergencyContact.phone && <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/>{staffFormHook.values.emergencyContact.phone.replace(/\D/g,'').length}/10</p>}
                        </div>
                        <div>
                          <label className="input-label text-xs">Relation</label>
                          <input className={`input-field text-sm ${ecTouched.relation && ecErrors.relation ? 'border-red-400' : ecTouched.relation && !ecErrors.relation && staffFormHook.values.emergencyContact.relation ? 'border-emerald-400' : ''}`}
                            placeholder="Mother / Brother" value={staffFormHook.values.emergencyContact.relation}
                            onChange={e => { setEC('relation', sanitizeName(e.target.value)); validateEC('relation', sanitizeName(e.target.value)); }}
                            onBlur={() => { setECTouched(p => ({...p, relation: true})); validateEC('relation', staffFormHook.values.emergencyContact.relation); }}/>
                          {ecTouched.relation && ecErrors.relation && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>{ecErrors.relation}</p>}
                          {ecTouched.relation && !ecErrors.relation && staffFormHook.values.emergencyContact.relation && <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/>✓</p>}
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="input-label">Notes <span className="ml-1 text-slate-400 font-normal">({staffFormHook.values.notes.length}/500)</span></label>
                      <textarea className="input-field h-16 resize-none text-sm" value={staffFormHook.values.notes}
                        onChange={e => staffFormHook.handleChange('notes', e.target.value)} placeholder="Any additional notes..." maxLength={500}/>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" disabled={saving} className="flex-1 py-2.5 text-white rounded-lg font-bold text-sm disabled:opacity-60" style={accentStyle}>
                        {saving ? 'Adding...' : 'Add Staff Member'}
                      </button>
                      <button type="button" onClick={() => { setShowAddForm(false); staffFormHook.reset(); setECErrors({}); setECTouched({}); }}
                        className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* View member detail */}
              {viewMember && (
                <div className="mb-6 p-6 bg-teal-50 rounded-xl border border-teal-100">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0" style={accentStyle}>
                        {viewMember.firstName?.[0]}{viewMember.lastName?.[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{viewMember.firstName} {viewMember.lastName}</h4>
                        <p className="text-xs text-slate-500 capitalize">{viewMember.role}</p>
                      </div>
                    </div>
                    <button onClick={() => setViewMember(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
                  </div>

                  <div className="flex items-center gap-2 mb-4 p-3 bg-white rounded-xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-500 mr-1">Status:</span>
                    {[
                      { value: 'active',   label: 'Active',   color: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200' },
                      { value: 'on_leave', label: 'On Leave', color: 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200' },
                      { value: 'inactive', label: 'Inactive', color: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200' },
                    ].map(opt => (
                      <button key={opt.value}
                        onClick={async () => {
                          try {
                            await staffAPI.update(viewMember._id, { status: opt.value });
                            setStaff(prev => prev.map(s => s._id === viewMember._id ? { ...s, status: opt.value } : s));
                            setViewMember(prev => ({ ...prev, status: opt.value }));
                            toast.success(`Status changed to ${opt.label}`);
                          } catch { toast.error('Failed to update status'); }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${viewMember.status === opt.value ? `${opt.color} ring-2 ring-offset-1 ring-current` : `${opt.color} opacity-60`}`}>
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                      {label:'Email',   value: viewMember.email},
                      {label:'Phone',   value: viewMember.phone},
                      {label:'NIC',     value: viewMember.nic},
                      {label:'Role',    value: viewMember.role},
                      {label:'Joined',  value: viewMember.joinDate ? new Date(viewMember.joinDate).toLocaleDateString() : 'N/A'},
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
                        <p className="font-bold text-slate-800">
                          {viewMember.emergencyContact.name} · {viewMember.emergencyContact.phone} · {viewMember.emergencyContact.relation}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-teal-200 flex items-center justify-between">
                    <button
                      onClick={() => setRemoveConfirm(viewMember)}
                      className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1 transition-colors">
                      <Trash2 className="w-3.5 h-3.5"/> Remove Staff Member
                    </button>
                    <button
                      onClick={() => setEditMember({ ...viewMember })}
                      className="text-xs text-teal-600 hover:text-teal-800 font-bold flex items-center gap-1 transition-colors">
                      ✏️ Edit Details
                    </button>
                  </div>
                </div>
              )}

              {/* Edit Staff Modal */}
              {editMember && (
                <>
                  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100]" onClick={() => setEditMember(null)} />
                  <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[200] w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-5">
                      <h4 className="font-bold text-slate-800 text-lg">Edit Staff Member</h4>
                      <button onClick={() => setEditMember(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="input-label">First Name</label>
                          <input className="input-field" value={editMember.firstName}
                            onChange={e => setEditMember(p => ({ ...p, firstName: sanitizeName(e.target.value) }))}/>
                        </div>
                        <div>
                          <label className="input-label">Last Name</label>
                          <input className="input-field" value={editMember.lastName}
                            onChange={e => setEditMember(p => ({ ...p, lastName: sanitizeName(e.target.value) }))}/>
                        </div>
                      </div>
                      <div>
                        <label className="input-label">Email</label>
                        <input type="email" className="input-field" value={editMember.email}
                          onChange={e => setEditMember(p => ({ ...p, email: e.target.value }))}/>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="input-label">Phone</label>
                          <input className="input-field" value={editMember.phone}
                            onChange={e => setEditMember(p => ({ ...p, phone: sanitizePhone(e.target.value) }))}/>
                        </div>
                        <div>
                          <label className="input-label">NIC</label>
                          <input className="input-field" value={editMember.nic}
                            onChange={e => setEditMember(p => ({ ...p, nic: sanitizeNIC(e.target.value) }))} maxLength={10}/>
                        </div>
                      </div>
                      <div>
                        <label className="input-label">Role</label>
                        <select className="input-field" value={editMember.role}
                          onChange={e => setEditMember(p => ({ ...p, role: e.target.value }))}>
                          {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="input-label">Address</label>
                        <input className="input-field" value={editMember.address || ''}
                          onChange={e => setEditMember(p => ({ ...p, address: e.target.value }))}/>
                      </div>
                      <div>
                        <label className="input-label">Notes</label>
                        <textarea className="input-field h-16 resize-none text-sm" value={editMember.notes || ''}
                          onChange={e => setEditMember(p => ({ ...p, notes: e.target.value }))} maxLength={500}/>
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button disabled={editSaving}
                          onClick={async () => {
                            setEditSaving(true);
                            try {
                              const r = await staffAPI.update(editMember._id, editMember);
                              setStaff(prev => prev.map(s => s._id === editMember._id ? r.data.data : s));
                              setViewMember(r.data.data);
                              toast.success('Staff details updated!');
                              setEditMember(null);
                            } catch { toast.error('Failed to update'); }
                            finally { setEditSaving(false); }
                          }}
                          className="flex-1 py-2.5 text-white rounded-lg font-bold text-sm disabled:opacity-60" style={accentStyle}>
                          {editSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button onClick={() => setEditMember(null)}
                          className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">Cancel</button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Remove Staff Confirm Modal */}
              {removeConfirm && (
                <>
                  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100]" onClick={() => setRemoveConfirm(null)} />
                  <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[200] w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                      <Trash2 className="w-6 h-6 text-red-500"/>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 text-center">Remove Staff Member?</h3>
                    <p className="text-sm text-slate-500 text-center mt-1 mb-1">
                      <span className="font-bold text-slate-700">{removeConfirm.firstName} {removeConfirm.lastName}</span>
                    </p>
                    <p className="text-xs text-slate-400 text-center mb-6">This action cannot be undone.</p>
                    <div className="flex gap-3">
                      <button onClick={() => setRemoveConfirm(null)}
                        className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-200 transition">
                        Cancel
                      </button>
                      <button onClick={removeStaff}
                        className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl text-sm hover:bg-red-600 transition">
                        Remove
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Staff list */}
              <div className="space-y-3">
                {staff.length === 0 && !showAddForm && (
                  <p className="text-sm text-slate-400 text-center py-8">No staff members yet. Click "+ Add Staff" to get started.</p>
                )}
                {staff.map(s => (
                  <div key={s._id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0" style={accentStyle}>
                      {s.firstName?.[0]}{s.lastName?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800">{s.firstName} {s.lastName}</p>
                      <p className="text-xs text-slate-500 capitalize">{s.role}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${
                      s.status === 'active'   ? 'bg-green-100 text-green-700' :
                      s.status === 'on_leave' ? 'bg-orange-100 text-orange-700' :
                                                'bg-slate-100 text-slate-600'}`}>
                      {s.status?.replace('_',' ')}
                    </span>
                    <button onClick={() => { setViewMember(s); setShowAddForm(false); }}
                      className="text-xs text-teal-600 hover:underline font-bold whitespace-nowrap">View</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Security / Password ──────────────────────────────────── */}
          {activeTab === 'security' && (
            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6">Change Password</h3>
              <form className="max-w-md space-y-5" onSubmit={handlePasswordSubmit} noValidate>
                <div>
                  <label className="input-label">Current Password</label>
                  <input type="password" className={pwFieldCls('current')} value={pwValues.current}
                    onChange={e => handlePwChange('current', e.target.value)} onBlur={() => handlePwBlur('current')}/>
                  <FieldMessage error={pwTouched.current && pwErrors.current}/>
                </div>
                <div>
                  <label className="input-label">New Password</label>
                  <input type="password" className={pwFieldCls('new')} value={pwValues.new}
                    onChange={e => handlePwChange('new', e.target.value)} onBlur={() => handlePwBlur('new')}/>
                  <FieldMessage error={pwTouched.new && pwErrors.new} success={pwTouched.new && !pwErrors.new && pwValues.new ? 'Strong enough' : ''}/>
                  {pwValues.new && (
                    <div className="mt-2">
                      <div className="flex gap-1 h-1">
                        {[1,2,3,4].map(i => {
                          const len = pwValues.new.length;
                          const strength = len < 6 ? 1 : len < 9 ? 2 : len < 12 ? 3 : 4;
                          const colors = ['bg-red-400','bg-orange-400','bg-yellow-400','bg-emerald-500'];
                          return <div key={i} className={`flex-1 rounded-full transition-all ${i <= strength ? colors[strength-1] : 'bg-slate-200'}`}/>;
                        })}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{pwValues.new.length < 6 ? 'Too short' : pwValues.new.length < 9 ? 'Fair' : pwValues.new.length < 12 ? 'Good' : 'Strong'}</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="input-label">Confirm Password</label>
                  <input type="password" className={pwFieldCls('confirm')} value={pwValues.confirm}
                    onChange={e => handlePwChange('confirm', e.target.value)} onBlur={() => handlePwBlur('confirm')}/>
                  <FieldMessage error={pwTouched.confirm && pwErrors.confirm} success={pwTouched.confirm && !pwErrors.confirm && pwValues.confirm ? 'Passwords match!' : ''}/>
                </div>
                <button type="submit" className="px-6 py-2.5 text-white rounded-lg text-sm font-bold" style={accentStyle}>Update Password</button>
              </form>
            </div>
          )}

          {/* ── Notifications ────────────────────────────────────────── */}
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

          {/* ── Delete Account ───────────────────────────────────────── */}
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
              <div className="mb-4">
                <label className="input-label">Type <span className="font-mono font-bold text-red-600">DELETE</span> to confirm</label>
                <input className={`input-field border-red-200 ${deleteConfirm === 'DELETE' ? 'border-red-500' : ''}`}
                  placeholder="DELETE" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)}/>
                {deleteConfirm && deleteConfirm !== 'DELETE' && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1 animate-fadeIn"><AlertCircle className="w-3 h-3"/>Type DELETE exactly (all caps)</p>
                )}
                {deleteConfirm === 'DELETE' && (
                  <p className="text-xs text-red-600 font-bold mt-1 animate-fadeIn">⚠️ Confirmed — you can now delete your account</p>
                )}
              </div>
              <button disabled={deleteConfirm !== 'DELETE'}
                onClick={() => toast.error('Please contact support to delete your account.')}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity">
                Delete My Account
              </button>
            </div>
          )}

        </div>
      </div>
      </div>
    </DashboardLayout>
  );
}