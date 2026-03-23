import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../landlordNav';
import { MessageSquare } from 'lucide-react';

export default function LandlordMessages() {
  return (
    <DashboardLayout navItems={navItems} accentColor="indigo">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-5 bg-indigo-100 rounded-full mb-5">
          <MessageSquare className="w-12 h-12 text-indigo-500" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Messaging — Coming Soon</h2>
        <p className="text-slate-500 max-w-sm">This feature is currently under implementation and will be available in the next release.</p>
      </div>
    </DashboardLayout>
  );
}