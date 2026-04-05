import { LayoutDashboard, Inbox, Briefcase, TrendingUp, MessageSquare, Settings } from 'lucide-react';
import fdash from 'assets/icons/fdash.png';
import freq from 'assets/icons/freq.png';
import fmess from 'assets/icons/fmessage.png';
import fset from 'assets/icons/fsettings.png';
import fjobs from 'assets/icons/fjobs.png';
import frep from 'assets/icons/freports.png';

export const navItems = [
  { to: '/facility/dashboard', label: 'Dashboard',   icon: fdash },
  { to: '/facility/requests',  label: 'Requests',    icon: freq },
  { to: '/facility/jobs',      label: 'Job Schedule',icon: fjobs },
  { to: '/facility/reports',   label: 'Reports',     icon: frep },
  { to: '/facility/messages',  label: 'Messages',    icon: fmess },
  { to: '/facility/settings',  label: 'Settings',    icon: fset },
  
];

