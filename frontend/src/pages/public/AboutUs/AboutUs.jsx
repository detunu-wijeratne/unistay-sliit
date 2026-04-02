import './AboutUs.css';
import Navbar from 'components/shared/Navbar/Navbar';
import Footer from 'components/shared/Footer/Footer';

export function AboutUs() {
  return (
    <div className="about-page-root">
      {/* Hero background overlay — matches the HTML version */}
      <div className="hero-bg-overlay" />

      <Navbar />

      {/* Header / Hero Section */}
      <header className="relative z-10 px-6 md:px-24 pt-20 pb-16 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-100 text-blue-600 font-bold text-xs mb-6 uppercase tracking-wider">
            Our Story
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 leading-tight">
            Redefining the <br />
            <span className="text-gradient">Student Living Experience</span>
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-2xl mx-auto">
            UniStay was born from a simple idea: university life is hard enough; finding a place to
            live shouldn't be. We connect students with safe homes, healthy meals, and reliable
            services.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-6 md:px-24 pb-24">

        {/* SECTION 1: MISSION */}
        <div className="glass-panel rounded-3xl overflow-hidden p-8 md:p-12 mb-20">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl font-bold text-slate-800">Our Mission</h2>
              <p className="text-slate-600 leading-relaxed">
                We believe every student deserves a safe, comfortable, and conducive environment to
                study and grow. Traditional housing markets are often fragmented, expensive, and
                unreliable.
              </p>
              <p className="text-slate-600 leading-relaxed">
                UniStay creates a unified ecosystem where verified landlords, meal providers, and
                service professionals come together to support your academic journey. We take care of
                the living, so you can focus on the learning.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4">
                <div className="flex items-start gap-3">
                  <div className="mission-icon-box">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">100% Verified</h4>
                    <p className="text-xs text-slate-500 mt-1">Every listing is physically checked.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mission-icon-box">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Student First</h4>
                    <p className="text-xs text-slate-500 mt-1">Built specifically for campus life.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-1/2 relative">
              <div className="mission-img-glow" />
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1000&auto=format&fit=crop"
                alt="Students studying"
                className="relative rounded-2xl shadow-lg w-full h-80 object-cover"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: STATS BAR */}
        <div className="stats-bar rounded-2xl p-10 text-white shadow-xl mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center stats-dividers">
            {[
              { stat: '10k+', label: 'Students Helped' },
              { stat: '500+', label: 'Verified Homes' },
              { stat: '50k',  label: 'Meals Delivered' },
              { stat: '24/7', label: 'Support Active' },
            ].map(({ stat, label }) => (
              <div key={label}>
                <div className="text-4xl font-extrabold mb-1">{stat}</div>
                <div className="text-blue-100 text-sm font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3: TEAM */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Meet the Team</h2>
            <p className="text-slate-500 mt-3">The passionate people behind the platform.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { name: 'Alex Morgan',    role: 'CEO & Founder',      bio: 'Former student who wanted to fix the housing crisis.',         img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop' },
              { name: 'Sarah Chen',     role: 'Head of Operations',  bio: 'Ensures every meal and service is delivered on time.',         img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop' },
              { name: 'Marcus Johnson', role: 'Lead Developer',       bio: 'Building the technology that connects our community.',         img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop' },
              { name: 'Emily Davis',    role: 'Community Manager',    bio: 'Keeping our landlords and students happy and connected.',      img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop' },
            ].map(({ name, role, bio, img }) => (
              <div key={name} className="team-card bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center">
                <img src={img} alt={name} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-slate-50 shadow-sm" />
                <h4 className="font-bold text-slate-900 text-lg">{name}</h4>
                <p className="text-blue-600 text-sm font-medium mb-3">{role}</p>
                <p className="text-slate-500 text-xs leading-relaxed">{bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4: VALUES */}
        <div className="glass-panel rounded-2xl p-10 md:p-14 text-center">
          <h2 className="text-3xl font-bold text-slate-800 mb-10">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                label: 'Safety First',
                desc: 'We rigorously vet every property and provider to ensure your peace of mind.',
                icon: (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                ),
              },
              {
                label: 'Community Driven',
                desc: 'We build connections between students, universities, and local providers.',
                icon: (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                ),
              },
              {
                label: 'Simplicity',
                desc: 'We remove the friction from student living through intuitive technology.',
                icon: (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                ),
              },
            ].map(({ label, desc, icon }) => (
              <div key={label} className="flex flex-col items-center">
                <div className="value-icon-box mb-5">{icon}</div>
                <h4 className="font-bold text-xl text-slate-900 mb-2">{label}</h4>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">{desc}</p>
              </div>
            ))}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}

export function ContactUs() {
  return (
    <div className="about-page-root">
      <div className="hero-bg-overlay" />
      <Navbar />
      <section className="relative z-10 px-6 md:px-24 py-20">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4 text-center">Contact Us</h1>
          <p className="text-slate-500 text-center mb-12">Have a question? We'd love to hear from you.</p>
          <div className="glass-panel rounded-2xl p-8">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="input-label">First Name</label><input type="text" className="input-field" placeholder="John" /></div>
                <div><label className="input-label">Last Name</label><input type="text" className="input-field" placeholder="Doe" /></div>
              </div>
              <div><label className="input-label">Email</label><input type="email" className="input-field" placeholder="you@example.com" /></div>
              <div><label className="input-label">Subject</label><input type="text" className="input-field" placeholder="How can we help?" /></div>
              <div><label className="input-label">Message</label><textarea className="input-field h-32 resize-none" placeholder="Your message..." /></div>
              <button className="w-full py-3.5 btn-primary text-white rounded-xl font-bold">Send Message</button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

export default AboutUs;