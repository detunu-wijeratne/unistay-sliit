import { BarChart3 } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';

export default function FacilityReports() {
  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-5 bg-teal-100 rounded-full mb-5">
          <BarChart3 className="w-12 h-12 text-teal-500" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Performance Report — Coming Soon</h2>
        <p className="text-slate-500 max-w-sm">This feature is currently under implementation and will be available in the next release.</p>
      </div>
    </DashboardLayout>
  );
}