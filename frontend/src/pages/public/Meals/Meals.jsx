import './Meals.css';
import { useState, useEffect } from 'react';
import Navbar from 'components/shared/Navbar/Navbar';
import Footer from 'components/shared/Footer/Footer';
import { mealAPI, mealCommentAPI } from 'services/api';
import { useAuth } from 'context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, X, Plus, Minus, Utensils, Search, CheckCircle, Star, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = { breakfast:'bg-yellow-100 text-yellow-700', lunch:'bg-green-100 text-green-700', dinner:'bg-indigo-100 text-indigo-700', snack:'bg-orange-100 text-orange-700' };
const FALLBACK_IMGS = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
  'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
  'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400',
];

export default function Meals() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [plans, setPlans]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [cart, setCart]           = useState([]);
  const [showCart, setShowCart]   = useState(false);
  const [ordering, setOrdering]   = useState(false);
  const [ordered, setOrdered]     = useState(false);
  const [detailPlan, setDetailPlan] = useState(null);
  const [comments, setComments]   = useState([]);
  const [comment, setComment]     = useState('');
  const [rating, setRating]       = useState(5);
  const [posting, setPosting]     = useState(false);

  useEffect(() => {
    mealAPI.getPlans()
      .then(r => setPlans(r.data.data || []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const openDetail = async (plan) => {
    setDetailPlan(plan); setComments([]); setComment(''); setRating(5);
    try { const r = await mealCommentAPI.get(plan._id); setComments(r.data.data || []); } catch {}
  };

  const submitComment = async () => {
    if (!user) { toast.error('Please login to comment'); navigate('/login'); return; }
    if (user.role !== 'student') { toast.error('Only students can comment'); return; }
    if (!comment.trim()) { toast.error('Write a comment first'); return; }
    setPosting(true);
    try {
      const r = await mealCommentAPI.add(detailPlan._id, { mealPlan: detailPlan._id, comment: comment.trim(), rating });
      setComments(prev => [r.data.data, ...prev]);
      setComment(''); setRating(5);
      toast.success('Comment posted!');
    } catch { toast.error('Failed to post comment'); }
    finally { setPosting(false); }
  };

  const filtered = plans.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const addToCart = (plan) => {
    setCart(prev => { const ex = prev.find(c => c.plan._id === plan._id); if (ex) return prev.map(c => c.plan._id===plan._id?{...c,qty:c.qty+1}:c); return [...prev,{plan,qty:1}]; });
    toast.success(`${plan.name} added to cart`);
  };
  const changeQty = (planId, delta) => setCart(prev => prev.map(c => c.plan._id===planId?{...c,qty:c.qty+delta}:c).filter(c => c.qty > 0));
  const cartCount = cart.reduce((s,c) => s+c.qty, 0);
  const cartTotal = cart.reduce((s,c) => s+c.plan.price*c.qty, 0);

  const placeOrder = async () => {
    if (!user) { toast.error('Please login to order'); navigate('/login'); return; }
    if (user.role !== 'student') { toast.error('Only students can order meals'); return; }
    setOrdering(true);
    try {
      const byProvider = {};
      cart.forEach(({ plan, qty }) => {
        const pid = plan.provider?._id || plan.provider;
        if (!byProvider[pid]) byProvider[pid] = { provider:pid, items:[], total:0 };
        byProvider[pid].items.push({ mealItem:plan.name, quantity:qty, price:plan.price });
        byProvider[pid].total += plan.price * qty;
      });
      await Promise.all(Object.values(byProvider).map(({ provider, items, total }) => mealAPI.createOrder({ provider, items, totalAmount:total })));
      setCart([]); setShowCart(false); setOrdered(true);
      toast.success('Order placed successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Order failed'); }
    finally { setOrdering(false); }
  };

  return (
    <div className="meals-page-wrapper">
      {/* Hero background image with left white shadow fade */}
      <div className="meals-hero-bg-overlay" />

      <Navbar/>

      {/* Header section - sits above the background */}
      <section className="relative z-10 px-6 md:px-24 pt-16 pb-12">
        {/* Title and Cart Row */}
        <div className="flex justify-between items-start mb-12">
          <div className="max-w-3xl">
            <div className="inline-block px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold mb-4 border border-orange-200">
              Exclusive Provider
            </div>
            <h1 className="text-4xl md:text-[2.75rem] font-bold text-[#1e3a8a] mb-4 leading-tight tracking-tight">
              Campus Eats Menu
            </h1>
            <p className="text-slate-600 text-lg leading-relaxed max-w-2xl font-medium">
              Order your daily meals or subscribe to a weekly plan.<br />
              Fresh, hygienic, and delivered directly to your boarding place.
            </p>
          </div>
          
          {/* My Cart button - far right */}
          <button onClick={() => setShowCart(true)}
            className="relative flex items-center gap-2 px-6 py-3 text-white font-bold rounded-xl shadow-lg transition hover:opacity-90 hover:shadow-xl flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#ea580c,#c2410c)' }}>
            <ShoppingCart className="w-5 h-5"/> My Cart
            {cartCount > 0 && <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-orange-600 text-xs font-extrabold rounded-full flex items-center justify-center shadow">{cartCount}</span>}
          </button>
        </div>

        {/* Search bar - full width */}
        <div className="meals-search-bar-container rounded-xl p-2 flex items-center w-full">
          <div className="relative flex-1 px-4 py-2">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-orange-500" />
            <input
              className="w-full pl-8 bg-transparent text-sm font-medium text-slate-700 outline-none py-2"
              placeholder="Search for food (e.g. Rice, Noodles, Kottu, Pizza)..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="px-10 py-3 btn-primary-meals-orange text-white rounded-lg font-bold text-sm flex-shrink-0">
            Find Food
          </button>
        </div>
      </section>

      {ordered && (
        <div className="relative z-10 mx-6 md:mx-24 mt-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0"/>
          <div><p className="font-bold text-green-800">Order placed!</p><p className="text-sm text-green-600">Track it in <a href="/student/meals" className="underline font-bold">My Meals</a>.</p></div>
          <button onClick={() => setOrdered(false)} className="ml-auto text-green-400"><X className="w-4 h-4"/></button>
        </div>
      )}

      {/* Meal cards section - sits above the background */}
      <section className="relative z-10 px-6 md:px-24 py-12 pb-20">
        {loading ? <p className="text-center text-slate-400 py-20">Loading meals...</p> : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400"><Utensils className="w-12 h-12 mx-auto mb-4 opacity-30"/><p className="text-lg font-semibold">No meals available right now.</p></div>
        ) : (
          <>
            <p className="text-slate-500 mb-6 font-medium">{filtered.length} meals found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((plan, idx) => {
                const cartItem = cart.find(c => c.plan._id === plan._id);
                return (
                  <div key={plan._id} className="meal-plan-card rounded-2xl overflow-hidden flex flex-col group">
                    <div className="h-48 overflow-hidden relative cursor-pointer" onClick={() => openDetail(plan)}>
                      <img src={plan.image || FALLBACK_IMGS[idx % FALLBACK_IMGS.length]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt={plan.name}/>
                      <span className={`absolute top-3 left-3 text-[10px] font-extrabold uppercase px-2 py-1 rounded-lg ${CATEGORY_COLORS[plan.category]||'bg-slate-100 text-slate-600'}`}>{plan.category}</span>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h4 className="font-bold text-slate-900 mb-1 cursor-pointer hover:text-orange-600" onClick={() => openDetail(plan)}>{plan.name}</h4>
                      {plan.description && <p className="text-xs text-slate-500 mb-2 line-clamp-2">{plan.description}</p>}
                      <p className="text-xs text-slate-400 mb-3">by <span className="font-semibold text-slate-600">{plan.provider?.firstName} {plan.provider?.lastName}</span></p>
                      <button onClick={() => openDetail(plan)} className="text-xs text-orange-500 font-bold flex items-center gap-1 mb-3 hover:text-orange-700">
                        <MessageCircle className="w-3 h-3"/> View details &amp; comments
                      </button>
                      <div className="mt-auto flex items-center justify-between">
                        <span className="text-xl font-extrabold text-slate-900">LKR {plan.price?.toLocaleString()}</span>
                        {cartItem ? (
                          <div className="flex items-center gap-2">
                            <button onClick={() => changeQty(plan._id,-1)} className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center hover:bg-orange-200"><Minus className="w-4 h-4"/></button>
                            <span className="font-extrabold w-5 text-center">{cartItem.qty}</span>
                            <button onClick={() => changeQty(plan._id,1)} className="w-8 h-8 rounded-lg text-white flex items-center justify-center" style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}><Plus className="w-4 h-4"/></button>
                          </div>
                        ) : (
                          <button onClick={() => addToCart(plan)} className="px-4 py-2 text-white text-xs font-bold rounded-xl hover:opacity-90" style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}>Add to Cart</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Meal Detail + Comments Modal */}
      {detailPlan && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => setDetailPlan(null)}/>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col" style={{ maxHeight:'90vh' }}>
            <div className="relative h-56 flex-shrink-0">
              <img src={detailPlan.image || FALLBACK_IMGS[0]} className="w-full h-full object-cover" alt={detailPlan.name}/>
              <button onClick={() => setDetailPlan(null)} className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center text-slate-700 shadow hover:bg-white"><X className="w-5 h-5"/></button>
              <span className={`absolute bottom-3 left-3 text-xs font-bold px-3 py-1 rounded-full capitalize ${CATEGORY_COLORS[detailPlan.category]||'bg-white text-slate-700'}`}>{detailPlan.category}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-extrabold text-slate-900">{detailPlan.name}</h2>
                <span className="text-2xl font-extrabold text-orange-600">LKR {detailPlan.price?.toLocaleString()}</span>
              </div>
              <p className="text-sm text-slate-500 mb-2">by <span className="font-semibold">{detailPlan.provider?.firstName} {detailPlan.provider?.lastName}</span></p>
              {detailPlan.description && <p className="text-slate-600 mb-4">{detailPlan.description}</p>}
              <button onClick={() => { addToCart(detailPlan); setDetailPlan(null); }}
                className="w-full py-3 text-white font-bold rounded-xl mb-6 hover:opacity-90 transition"
                style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}>Add to Cart</button>

              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><MessageCircle className="w-5 h-5"/> Comments ({comments.length})</h3>

              {user?.role === 'student' && (
                <div className="mb-5 p-4 bg-orange-50 rounded-xl border border-orange-100">
                  <div className="flex gap-1 mb-3">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} onClick={() => setRating(s)}><Star className={`w-5 h-5 ${s<=rating?'fill-orange-400 text-orange-400':'text-slate-300'}`}/></button>
                    ))}
                  </div>
                  <textarea className="w-full border border-orange-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white resize-none h-20"
                    placeholder="Share your thoughts..." value={comment} onChange={e => setComment(e.target.value)} maxLength={500}/>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-slate-400">{comment.length}/500</span>
                    <button onClick={submitComment} disabled={posting || !comment.trim()}
                      className="flex items-center gap-2 px-4 py-2 text-white text-sm font-bold rounded-lg disabled:opacity-50"
                      style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}>
                      <Send className="w-3.5 h-3.5"/> {posting ? 'Posting...' : 'Post'}
                    </button>
                  </div>
                </div>
              )}
              {!user && <p className="text-sm text-slate-400 mb-4 text-center">Please <a href="/login" className="text-orange-600 font-bold">login</a> to leave a comment.</p>}

              <div className="space-y-3">
                {comments.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No comments yet. Be the first!</p>}
                {comments.map(cm => (
                  <div key={cm._id} className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs">
                          {cm.student?.firstName?.[0]}{cm.student?.lastName?.[0]}
                        </div>
                        <span className="font-bold text-slate-800 text-sm">{cm.student?.firstName} {cm.student?.lastName}</span>
                      </div>
                      {cm.rating && <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s<=cm.rating?'fill-orange-400 text-orange-400':'text-slate-200'}`}/>)}</div>}
                    </div>
                    <p className="text-sm text-slate-700">{cm.comment}</p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(cm.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={() => setShowCart(false)}/>
          <aside className="fixed top-0 right-0 h-full w-[380px] bg-white shadow-2xl z-50 flex flex-col">
            <div className="p-6 border-b flex justify-between items-center">
              <div><h2 className="text-xl font-extrabold text-slate-900">Your Cart</h2><p className="text-xs text-slate-400">{cartCount} item{cartCount!==1?'s':''}</p></div>
              <button onClick={() => setShowCart(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X className="w-5 h-5"/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {cart.length === 0 ? <div className="text-center py-16 text-slate-400"><ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30"/><p className="font-semibold">Cart is empty</p></div>
              : cart.map(({ plan, qty }) => (
                <div key={plan._id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex-1 min-w-0"><p className="font-bold text-slate-900 text-sm truncate">{plan.name}</p><p className="text-sm font-bold text-orange-600 mt-1">LKR {(plan.price*qty).toLocaleString()}</p></div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => changeQty(plan._id,-1)} className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center"><Minus className="w-3 h-3"/></button>
                    <span className="w-5 text-center font-bold text-sm">{qty}</span>
                    <button onClick={() => changeQty(plan._id,1)} className="w-7 h-7 rounded-lg text-white flex items-center justify-center" style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}><Plus className="w-3 h-3"/></button>
                  </div>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="p-6 border-t bg-slate-50">
                <div className="flex justify-between items-center mb-4"><span className="font-bold text-slate-700">Total</span><span className="text-2xl font-extrabold text-slate-900">LKR {cartTotal.toLocaleString()}</span></div>
                <button onClick={placeOrder} disabled={ordering} className="w-full py-4 text-white font-bold rounded-xl shadow disabled:opacity-60" style={{background:'linear-gradient(135deg,#ea580c,#c2410c)'}}>
                  {ordering?'Placing Order...':!user?'Login to Order':'Place Order'}
                </button>
              </div>
            )}
          </aside>
        </>
      )}
      <Footer/>
    </div>
  );
}