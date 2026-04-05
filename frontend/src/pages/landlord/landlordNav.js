import { LayoutDashboard, Home, ClipboardCheck, Users, Wallet, Wrench, MessageSquare, Settings } from 'lucide-react';
import dashicon from 'assets/icons/pdash.png';
import home from 'assets/icons/phome.png';
import bookings from 'assets/icons/bookings.png';
import tenants from 'assets/icons/ptenants.png';
import payments from 'assets/icons/ppayment.png';
import requests from 'assets/icons/maintain.png';
import message from 'assets/icons/pmessage.png';
import setting from 'assets/icons/psettings.png';


export const navItems = [
  { to: '/landlord/dashboard',  label: 'Dashboard',        icon: dashicon },
  { to: '/landlord/properties', label: 'Properties',       icon: home },
  { to: '/landlord/bookings',   label: 'Bookings',         icon: bookings },
  { to: '/landlord/tenants',    label: 'Tenants',          icon: tenants },
  { to: '/landlord/payments',   label: 'Payments',         icon: payments },
  { to: '/landlord/requests',   label: 'Service Requests', icon: requests },
  { to: '/landlord/messages',   label: 'Messages',         icon: message },
  { to: '/landlord/settings',   label: 'Settings',         icon: setting },
];
