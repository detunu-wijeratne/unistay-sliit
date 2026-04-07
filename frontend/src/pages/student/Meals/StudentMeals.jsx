import React, { useState, useEffect } from 'react';
import './StudentMeals.css';

import { LayoutDashboard, BookOpen, Utensils, CreditCard, Sparkles, Shirt, Wrench, MessageSquare, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { mealAPI } from 'services/api';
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

const statusBadge = { delivered:'badge-green', ready:'badge-green', preparing:'badge-orange', pending:'badge-blue', confirmed:'badge-blue', cancelled:'badge-red' };

export default function StudentMeals() {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    mealAPI.getMyOrders()
      .then(r => setOrders(r.data.data))
      .catch(() => toast.error('Failed to load meal orders'))
      .finally(() => setLoading(false));
  }, []);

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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-extrabold text-white">Meal Orders</h2>
        <a href="/meals" className="px-5 py-2 btn-primary text-white rounded-lg font-bold text-sm">Browse Meal Plans</a>
      </div>

      <div className="glass-panel overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-slate-400">No meal orders yet. Browse meal plans to get started.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Meal Plan','Provider','Date','Amount','Status','Details'].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <React.Fragment key={o._id}>
                  <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-5 py-4 font-semibold text-slate-900">Order #{o._id?.slice(-6)}</td>
                    <td className="px-5 py-4 text-slate-500">{o.provider?.firstName} {o.provider?.lastName}</td>
                    <td className="px-5 py-4 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4 font-bold text-slate-900">LKR {o.totalAmount?.toLocaleString()}</td>
                    <td className="px-5 py-4"><span className={`badge ${statusBadge[o.status]||'badge-blue'}`}>{o.status}</span></td>
                    <td className="px-5 py-4">
                      <button onClick={() => setExpandedId(expandedId===o._id ? null : o._id)}
                        className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800">
                        {expandedId===o._id
                          ? <><ChevronUp className="w-3 h-3"/> Hide</>
                          : <><ChevronDown className="w-3 h-3"/> More</>
                        }
                      </button>
                    </td>
                  </tr>
                  {expandedId === o._id && (
                    <tr className="bg-blue-50/40 border-b border-slate-100">
                      <td colSpan={6} className="px-5 py-4">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Items Ordered</p>
                          {(o.items || []).map((item, i) => (
                            <div key={i} className="flex justify-between text-sm py-1.5 border-b border-slate-100 last:border-0">
                              <span className="text-slate-700">
                                {item.mealItem} <span className="text-slate-400">x{item.quantity}</span>
                              </span>
                              <span className="font-bold text-slate-800">
                                LKR {(item.price * item.quantity).toLocaleString()}
                              </span>
                            </div>
                          ))}
                          <div className="flex justify-between pt-2">
                            <span className="font-bold text-slate-700">Total</span>
                            <span className="font-extrabold text-blue-700">LKR {o.totalAmount?.toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-slate-400 pt-1">
                            Ordered: {new Date(o.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </div>
      </div>
    </DashboardLayout>
  );
}
