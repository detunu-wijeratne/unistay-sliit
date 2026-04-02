import './Services.css';
import Navbar from 'components/shared/Navbar/Navbar';
import Footer from 'components/shared/Footer/Footer';
import { Link } from 'react-router-dom';
import { Sparkles, Wrench, Shirt, Check } from 'lucide-react';

const services = [
  { icon: <Wrench className="w-5 h-5" />, title: 'Maintenance Requests', desc: 'Report and track repairs', img: 'https://images.unsplash.com/photo-1607400201515-c2c41c07d307' },
  { icon: <Sparkles className="w-5 h-5" />, title: 'Cleaning Services', desc: 'Request room cleaning', img: 'https://images.unsplash.com/photo-1686178827149-6d55c72d81df' },
  { icon: <Shirt className="w-5 h-5" />, title: 'Laundry Services', desc: 'Request laundry service', img: 'https://images.unsplash.com/photo-1696546761269-a8f9d2b80512' },
];

const whyUsFeatures = [
  { title: 'Trusted Professionals', desc: 'Qualified and vetted service providers' },
  { title: 'Affordable Pricing', desc: 'Student budget friendly rates' },
  { title: 'Quick & Convenient', desc: 'Easy booking and fast fulfillment' },
  { title: 'Trackable Requests', desc: 'Monitor status through your dashboard' },
];

export default function Services() {
  return (
    <div className="services-page-wrapper">
      {/* Hero background image */}
      <div className="services-hero-bg-overlay" />

      <Navbar />

      {/* Header / Hero Section */}
      <header className="relative z-10 px-6 md:px-24 pt-16 pb-12">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl md:text-[2.75rem] font-bold text-[#1e3a8a] mb-4 leading-tight tracking-tight">
            Easy Service Booking for Students
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-2xl font-medium">
            Request maintenance, cleaning, and laundry services for your student housing.<br />
            Manage it all in one convenient platform.
          </p>
        </div>

        {/* 3-Item Service Tabs */}
        <div className="services-glass-panel rounded-xl flex flex-col md:flex-row items-center justify-between w-full shadow-sm">
          <div className="flex-1 flex items-center justify-center gap-3 py-6 px-6 border-b md:border-b-0 md:border-r border-slate-200 w-full md:w-auto hover:bg-slate-50 transition cursor-pointer">
            <Wrench className="text-blue-600 w-6 h-6" />
            <span className="font-bold text-slate-800 text-lg">Maintenance Requests</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-3 py-6 px-6 border-b md:border-b-0 md:border-r border-slate-200 w-full md:w-auto hover:bg-slate-50 transition cursor-pointer">
            <Sparkles className="text-blue-600 w-6 h-6" />
            <span className="font-bold text-slate-800 text-lg">Cleaning Services</span>
          </div>
          <div className="flex-1 flex items-center justify-center gap-3 py-6 px-6 w-full md:w-auto hover:bg-slate-50 transition cursor-pointer">
            <Shirt className="text-blue-600 w-6 h-6" />
            <span className="font-bold text-slate-800 text-lg">Laundry Services</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-6 md:px-24 pb-20">
        
        {/* SECTION 1: VERTICAL CARDS */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Manage Your Student Housing with Ease</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map(s => (
              <div key={s.title} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition p-5">
                <div className="h-44 overflow-hidden rounded-lg mb-4">
                  <img src={s.img} className="w-full h-full object-cover" alt={s.title} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-blue-600">{s.icon}</span>
                    <h3 className="font-bold text-lg text-slate-900">{s.title}</h3>
                  </div>
                  <p className="text-slate-500 text-sm mb-5">{s.desc}</p>
                  <Link to="/register" className="block w-full py-2.5 btn-gradient-services text-white rounded-md font-bold text-sm shadow-sm text-center">
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: WHY USE OUR SERVICES */}
        <div className="services-why-us-bg rounded-[2rem] p-8 md:p-12">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800">Why Use Our Services?</h2>
            <div className="h-1 w-20 bg-blue-200/50 mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {whyUsFeatures.map((feature, idx) => (
              <div key={idx} className="services-why-us-card p-6 rounded-xl shadow-sm flex items-start gap-4">
                <div className="bg-blue-500 rounded text-white p-1 shrink-0 mt-1 shadow-sm">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-lg">{feature.title}</h4>
                  <p className="text-slate-500 text-sm mt-1">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}