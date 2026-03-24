import { ShoppingBag } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../mealNav';

export default function MealSales() {
  return (
    <DashboardLayout navItems={navItems} accentColor="orange">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-5 bg-orange-100 rounded-full mb-5">
          <ShoppingBag className="w-12 h-12 text-orange-500" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Performance Report — Coming Soon</h2>
        <p className="text-slate-500 max-w-sm">This feature is currently under implementation and will be available in the next release.</p>
      </div>
    </DashboardLayout>
  );
}