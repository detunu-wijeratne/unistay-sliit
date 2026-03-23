import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { LayoutDashboard, BookOpen, Utensils, CreditCard, Sparkles, Shirt, Wrench, MessageSquare, Settings } from 'lucide-react';

const navItems = [
  { to: '/student/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/student/booking',     label: 'My Booking',  icon: BookOpen },
  { to: '/student/meals',       label: 'Meal Orders', icon: Utensils },
  { to: '/student/payments',    label: 'Payments',    icon: CreditCard },
  { to: '/student/cleaning',    label: 'Cleaning',    icon: Sparkles },
  { to: '/student/laundry',     label: 'Laundry',     icon: Shirt },
  { to: '/student/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/student/messages',    label: 'Messages',    icon: MessageSquare },
  { to: '/student/settings',    label: 'Settings',    icon: Settings },
];

export default function StudentMessages() {
  return (
    <DashboardLayout navItems={navItems} accentColor="blue">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-5 bg-blue-100 rounded-full mb-5">
          <MessageSquare className="w-12 h-12 text-blue-500" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Messaging — Coming Soon</h2>
        <p className="text-slate-500 max-w-sm">This feature is currently under implementation and will be available in the next release.</p>
      </div>
    </DashboardLayout>
  );
}