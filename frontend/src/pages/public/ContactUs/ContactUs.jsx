import './ContactUs.css';
import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import Navbar from 'components/shared/Navbar/Navbar';
import Footer from 'components/shared/Footer/Footer';
import toast from 'react-hot-toast';

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Message sent! We'll get back to you within 24 hours.");
      setForm({ name: '', email: '', subject: '', message: '' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="contact-page-root">
      {/* Hero background overlay — matches the HTML version */}
      <div className="contact-hero-bg-overlay" />

      <Navbar />

      {/* Header */}
      <header className="relative z-10 px-6 md:px-24 pt-20 pb-16 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
            Get in Touch
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-xl mx-auto">
            Have questions about a property, meal plan, or service? We're here to help you navigate
            your student living experience.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-6 md:px-24 pb-24">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">

          {/* LEFT: CONTACT FORM */}
          <div className="contact-glass-panel p-8 md:p-10 rounded-3xl">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Send us a Message</h3>
            <form className="contact-form space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                  <input type="text" className="contact-form-input" placeholder="Kamal" required
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                  <input type="text" className="contact-form-input" placeholder="Perera" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                <input type="email" className="contact-form-input" placeholder="john@university.edu" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Subject</label>
                <select className="contact-form-input" value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })} required>
                  <option value="">Select a topic...</option>
                  <option>General Inquiry</option>
                  <option>Property Booking Support</option>
                  <option>Meal Plan Issue</option>
                  <option>Service Request</option>
                  <option>Payment Issue</option>
                  <option>Maintenance Request</option>
                  <option>Account Help</option>
                  <option>Partnership</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                <textarea className="contact-form-input contact-form-textarea"
                  placeholder="How can we help you today?"
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
              </div>

              <button type="submit" disabled={loading}
                className="contact-btn-gradient w-full py-3.5 text-white rounded-xl font-bold text-lg shadow-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-60">
                {loading
                  ? <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  : <Send className="w-5 h-5" />}
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* RIGHT: INFO & MAP */}
          <div className="flex flex-col gap-8">

            {/* Contact Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: <Mail className="w-6 h-6" />,
                  title: 'Email Support',
                  desc: 'Our team usually responds within 24 hours.',
                  link: 'mailto:support@unistay.com',
                  linkLabel: 'support@unistay.com',
                },
                {
                  icon: <Phone className="w-6 h-6" />,
                  title: 'Phone Support',
                  desc: 'Mon-Fri from 8am to 6pm.',
                  link: 'tel:+123456789',
                  linkLabel: '+94 123 456 789',
                },
              ].map(({ icon, title, desc, link, linkLabel }) => (
                <div key={title} className="contact-card bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="contact-info-icon-box mb-4">{icon}</div>
                  <h4 className="font-bold text-slate-900 mb-1">{title}</h4>
                  <p className="text-slate-500 text-sm mb-2">{desc}</p>
                  <a href={link} className="text-blue-600 font-bold text-sm">{linkLabel}</a>
                </div>
              ))}
            </div>

            {/* Office Location Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="contact-info-icon-box flex-shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Main Office</h4>
                  <p className="text-slate-500 text-sm">45 Galle Road ,Colombo 03, Sri Lanka</p>
                </div>
              </div>
              <div className="w-full flex-1 min-h-64 bg-slate-100 rounded-xl overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1000&auto=format&fit=crop"
                  alt="Office map"
                  className="w-full h-full object-cover opacity-80 hover:opacity-100 transition duration-500"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-white px-4 py-2 rounded-lg shadow-lg font-bold text-slate-800 text-sm flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600 fill-blue-600" /> We are here
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mt-24">
          <h3 className="text-2xl font-bold text-slate-800 mb-8 text-center">Frequently Asked Questions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { q: 'How do I verify?',   a: 'Upload your student ID in the profile settings to get the verified badge.' },
              { q: 'Refund Policy?',     a: 'Refunds are processed within 5-7 business days for cancelled services.' },
              { q: 'Landlord Account?',  a: 'Register as a partner to list your properties on UniStay.' },
            ].map(({ q, a }) => (
              <div key={q} className="contact-faq-card p-6 rounded-xl">
                <h5 className="font-bold text-slate-900 mb-2">{q}</h5>
                <p className="text-sm text-slate-500">{a}</p>
              </div>
            ))}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}