import { LayoutDashboard, UtensilsCrossed, ClipboardList, PlusCircle, TrendingUp, MessageSquare, Settings } from 'lucide-react';
import dash from 'assets/icons/mdash.png';
import menue from 'assets/icons/mmenue.png';
import orders from 'assets/icons/morders.png';
import add from 'assets/icons/madd.png';
import reports from 'assets/icons/mreports.png';
import message from 'assets/icons/mmessage.png';
import settings from 'assets/icons/msetting.png';

export const navItems = [
  { to: '/meal/dashboard', label: 'Dashboard',    icon: dash },
  { to: '/meal/menu',      label: 'Menu',         icon: menue },
  { to: '/meal/orders',    label: 'Orders',       icon: orders },
  { to: '/meal/add-item',  label: 'Add Item',     icon: add },
  { to: '/meal/sales',     label: 'Sales Report', icon: reports },
  { to: '/meal/messages',  label: 'Messages',     icon: message },
  { to: '/meal/settings',  label: 'Settings',     icon: settings },
];
