import './MealMenu.css';
import { useState, useEffect } from 'react';
import { Edit3, Trash2, Plus } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../mealNav';
import { useNavigate } from 'react-router-dom';
import { mealAPI } from 'services/api';
import toast from 'react-hot-toast';
import mealImage from 'assets/meal4.jpg';

const foodImages = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400',
  'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
  'https://images.unsplash.com/photo-1604152135912-04a022e23696?w=400',
];

export default function MealMenu() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId]   = useState(null);
  const [editForm, setEditForm]     = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const CATEGORY_MAP = { 'Breakfast':'breakfast','Lunch':'lunch','Dinner':'dinner','Short Eats':'snack','Drinks':'snack' };
  const DISPLAY_CAT  = { breakfast:'Breakfast', lunch:'Lunch', dinner:'Dinner', snack:'Short Eats' };

  const startEdit = (item) => {
    setEditingId(item._id);
    setEditForm({ name: item.name, price: item.price, description: item.description || '', category: DISPLAY_CAT[item.category] || 'Lunch', isActive: item.isActive });
    setEditErrors({});
  };

  const validateEdit = (f) => {
    const e = {};
    if (!f.name?.trim()) e.name = 'Name required';
    else if (f.name.trim().length < 3) e.name = 'Min 3 characters';
    if (!f.price || Number(f.price) <= 0) e.price = 'Enter a valid price';
    else if (Number(f.price) < 50) e.price = 'Minimum LKR 50';
    if (f.description && f.description.length > 500) e.description = 'Max 500 characters';
    return e;
  };

  const saveEdit = async (id) => {
    const errs = validateEdit(editForm);
    if (Object.keys(errs).length) { setEditErrors(errs); return; }
    setSavingEdit(true);
    try {
      const r = await mealAPI.updatePlan(id, {
        name: editForm.name, price: Number(editForm.price),
        description: editForm.description, category: CATEGORY_MAP[editForm.category] || 'snack',
        isActive: editForm.isActive,
      });
      setItems(prev => prev.map(i => i._id === id ? r.data.data : i));
      toast.success('Item updated!');
      setEditingId(null);
    } catch { toast.error('Failed to update'); }
    finally { setSavingEdit(false); }
  };

  useEffect(() => {
    mealAPI.getMyPlans()
      .then(r => setItems(r.data.data))
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  }, []);

  const toggleAvail = async (id, current) => {
    try {
      const r = await mealAPI.updatePlan(id, { isActive: !current });
      setItems(prev => prev.map(i => i._id === id ? r.data.data : i));
    } catch { toast.error('Failed to update'); }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Remove this item?')) return;
    try {
      await mealAPI.deletePlan(id);
      setItems(prev => prev.filter(i => i._id !== id));
      toast.success('Item removed');
    } catch { toast.error('Failed to delete'); }
  };

  const categories = ['All', ...new Set(items.map(i => i.category).filter(Boolean))];
  const filtered = filter === 'All' ? items : items.filter(i => i.category === filter);

  return (
    <DashboardLayout navItems={navItems} accentColor="orange">
      <div
        className="meal-menu-page"
        style={{
          backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.5)), url(${mealImage})`,
        }}
      >
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Menu Management</h1>
        <button onClick={() => navigate('/meal/add-item')} className="px-5 py-2.5 text-white rounded-xl font-bold shadow-lg flex items-center gap-2 transition hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,#ea580c,#c2410c)' }}>
          <Plus className="w-5 h-5" /> Add Item
        </button>
      </div>

      <div className="flex gap-2 mb-8 bg-white/60 p-1.5 rounded-xl w-fit border border-slate-200">
        {categories.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${filter === f ? 'text-white shadow-sm' : 'text-slate-600 hover:bg-orange-50'}`}
            style={filter === f ? { background: 'linear-gradient(135deg,#ea580c,#c2410c)' } : {}}>
            {f}
          </button>
        ))}
      </div>

      {loading ? <p className="text-slate-400 text-center py-12">Loading menu...</p> : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 mb-4">No menu items yet.</p>
          <button onClick={() => navigate('/meal/add-item')} className="px-5 py-2.5 text-white rounded-xl font-bold" style={{ background: 'linear-gradient(135deg,#ea580c,#c2410c)' }}>Add First Item</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((item, idx) => (
            <div key={item._id} className={`glass-panel p-4 flex flex-col group hover:shadow-lg transition`}>
              <div className={`relative h-40 rounded-xl overflow-hidden mb-4 ${!item.isActive ? 'grayscale' : ''}`}>
                <img src={item.image || foodImages[idx % foodImages.length]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt={item.name} />
                <span className={`absolute top-2 right-2 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm ${item.isActive ? 'bg-green-500' : 'bg-red-500'}`}>
                  {item.isActive ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-slate-900 text-sm">{item.name}</h3>
                <p className="font-bold text-orange-600 text-sm flex-shrink-0 ml-2">Rs {item.price?.toLocaleString()}</p>
              </div>
              <p className="text-xs text-slate-400 mb-4">{item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1) : 'Meal'}</p>
              <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-3">
                <button onClick={() => toggleAvail(item._id, item.isActive)}
                  className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${item.isActive ? '' : 'bg-slate-300'}`}
                  style={item.isActive ? { background: 'linear-gradient(135deg,#ea580c,#c2410c)' } : {}}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${item.isActive ? 'left-5' : 'left-0.5'}`} />
                </button>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(item)} className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded-lg transition">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteItem(item._id)} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Meal Modal */}
      {editingId && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={() => setEditingId(null)}/>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Edit Menu Item</h3>
              <button onClick={() => setEditingId(null)} className="p-1.5 hover:bg-slate-200 rounded-full text-slate-500">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="input-label">Name</label>
                <input className={`input-field ${editErrors.name?'border-red-400':''}`} value={editForm.name}
                  onChange={e => { setEditForm(f=>({...f,name:e.target.value})); setEditErrors(er=>({...er,name:undefined})); }}/>
                {editErrors.name && <p className="text-xs text-red-500 mt-1">{editErrors.name}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Price (LKR)</label>
                  <input type="number" className={`input-field ${editErrors.price?'border-red-400':''}`} value={editForm.price} min="50"
                    onChange={e => { setEditForm(f=>({...f,price:e.target.value})); setEditErrors(er=>({...er,price:undefined})); }}/>
                  {editErrors.price && <p className="text-xs text-red-500 mt-1">{editErrors.price}</p>}
                </div>
                <div>
                  <label className="input-label">Category</label>
                  <select className="input-field" value={editForm.category} onChange={e => setEditForm(f=>({...f,category:e.target.value}))}>
                    {['Breakfast','Lunch','Dinner','Short Eats','Drinks'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="input-label">Description</label>
                <textarea className={`input-field h-20 resize-none ${editErrors.description?'border-red-400':''}`}
                  value={editForm.description} maxLength={500}
                  onChange={e => { setEditForm(f=>({...f,description:e.target.value})); setEditErrors(er=>({...er,description:undefined})); }}/>
                <div className="flex justify-between">
                  {editErrors.description && <p className="text-xs text-red-500">{editErrors.description}</p>}
                  <span className="text-xs text-slate-400 ml-auto">{editForm.description?.length||0}/500</span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editForm.isActive} onChange={e => setEditForm(f=>({...f,isActive:e.target.checked}))} className="rounded"/>
                <span className="text-sm font-semibold text-slate-700">Available now</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => saveEdit(editingId)} disabled={savingEdit}
                  className="flex-1 py-3 text-white font-bold rounded-xl disabled:opacity-60"
                  style={{ background:'linear-gradient(135deg,#ea580c,#c2410c)' }}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditingId(null)} className="px-5 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
              </div>
            </div>
          </div>
        </>
      )}
      </div>
    </DashboardLayout>
  );
}
