import './LandlordBookings.css';
import { useState, useEffect } from 'react';
import { Check, X, Eye, Search } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../landlordNav';
import { bookingAPI } from 'services/api';
import toast from 'react-hot-toast';

const statusBadge = {
  pending: 'badge-orange',
  approved: 'badge-green',
  active: 'badge-green',
  cancelled: 'badge-red',
  rejected: 'badge-red'
};

export default function LandlordBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewBooking, setViewBooking] = useState(null);

  useEffect(() => {
    bookingAPI.getLandlord()
      .then(r => setBookings(r.data.data))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await bookingAPI.updateStatus(id, { status });
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status } : b));
      if (viewBooking?._id === id) setViewBooking(prev => ({ ...prev, status }));
      toast.success(`Booking ${status}`);
    } catch {
      toast.error('Failed to update booking');
    }
  };

  const filtered = bookings.filter(
    b =>
      (filter === 'all' || b.status === filter) &&
      `${b.tenant?.firstName} ${b.tenant?.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout navItems={navItems} accentColor="indigo">
      <div className="landlord-bookings-bg">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Booking Requests</h1>

        <div className="glass-panel overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/50">
            <div className="flex gap-2 flex-wrap">
              {['all', 'pending', 'approved', 'cancelled'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg capitalize transition ${
                    filter === f
                      ? 'text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                  style={filter === f ? { background: 'linear-gradient(135deg,#4f46e5,#4338ca)' } : {}}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2 w-4 h-4 text-slate-400" />
              <input
                placeholder="Search student..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <p className="text-center py-12 text-black">Loading bookings...</p>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50/80">
                  <tr>
                    {['Student', 'Property', 'Monthly Rent', 'Requested', 'Status', 'Actions'].map(h => (
                      <th
                        key={h}
                        className={`text-left text-xs uppercase tracking-wide text-slate-400 font-bold px-4 py-4 ${
                          h === 'Actions' ? 'text-right' : ''
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-black">
                        No bookings found
                      </td>
                    </tr>
                  )}

                  {filtered.map(b => (
                    <tr
                      key={b._id}
                      className={`booking-row border-t border-slate-100 transition ${
                        b.status === 'cancelled' ? 'opacity-60' : ''
                      } ${b.status === 'pending' ? 'pending' : ''}`}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-sm">
                            {b.tenant?.firstName?.[0]}{b.tenant?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">
                              {b.tenant?.firstName} {b.tenant?.lastName}
                            </p>
                            <p className="text-xs text-slate-500">{b.tenant?.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-800">{b.property?.title}</p>
                        <p className="text-xs text-slate-500">{b.property?.address}</p>
                      </td>

                      <td className="px-4 py-4 font-bold text-slate-800">
                        LKR {b.monthlyRent?.toLocaleString()}
                      </td>

                      <td className="px-4 py-4 text-slate-500 text-sm">
                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}
                      </td>

                      <td className="px-4 py-4">
                        <span className={`badge ${statusBadge[b.status] || 'badge-slate'}`}>
                          {b.status}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewBooking(b)}
                            className="action-btn p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
                            title="View tenant details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {b.status === 'pending' && (
                            <>
                              <button
                                onClick={() => updateStatus(b._id, 'approved')}
                                className="action-btn p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                                title="Approve"
                              >
                                <Check className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => updateStatus(b._id, 'rejected')}
                                className="action-btn p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                                title="Reject"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {viewBooking && (
          <>
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setViewBooking(null)}
            />

            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-2xl z-50 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-800">Booking Details</h3>
                <button
                  onClick={() => setViewBooking(null)}
                  className="p-1.5 hover:bg-slate-200 rounded-full text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl">
                  <div className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {viewBooking.tenant?.firstName?.[0]}{viewBooking.tenant?.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-900 text-lg">
                      {viewBooking.tenant?.firstName} {viewBooking.tenant?.lastName}
                    </p>
                    <span className="badge badge-blue">Student</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Email', value: viewBooking.tenant?.email },
                    { label: 'Phone', value: viewBooking.tenant?.phone || 'Not provided' },
                    { label: 'University', value: viewBooking.tenant?.university || 'Not provided' },
                    { label: 'Property', value: viewBooking.property?.title },
                    { label: 'Start Date', value: viewBooking.startDate ? new Date(viewBooking.startDate).toLocaleDateString() : '—' },
                    { label: 'Requested', value: new Date(viewBooking.createdAt).toLocaleDateString() },
                  ].map(row => (
                    <div key={row.label} className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 mb-1">{row.label}</p>
                      <p className="text-sm font-semibold text-slate-800">{row.value}</p>
                    </div>
                  ))}
                </div>

                {viewBooking.message && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <p className="text-xs font-bold text-slate-400 mb-1">Student Message</p>
                    <p className="text-sm text-slate-700">{viewBooking.message}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-700">Monthly Rent</span>
                  <span className="text-xl font-extrabold text-indigo-700">
                    LKR {viewBooking.monthlyRent?.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Status</span>
                  <span className={`badge ${statusBadge[viewBooking.status]}`}>
                    {viewBooking.status}
                  </span>
                </div>

                {viewBooking.status === 'pending' && (
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        updateStatus(viewBooking._id, 'rejected');
                        setViewBooking(null);
                      }}
                      className="flex-1 py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100"
                    >
                      Reject
                    </button>

                    <button
                      onClick={() => {
                        updateStatus(viewBooking._id, 'approved');
                        setViewBooking(null);
                      }}
                      className="flex-1 py-3 text-white font-bold rounded-xl hover:opacity-90"
                      style={{ background: 'linear-gradient(135deg,#4f46e5,#4338ca)' }}
                    >
                      Approve
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}