import './MealSales.css';
import { useState, useRef } from 'react';
import { DollarSign, ShoppingBag, Star, Users, TrendingUp, Download, Loader2 } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../mealNav';
import toast from 'react-hot-toast';
import meal1 from 'assets/meal4.jpg';
import logo from 'assets/logo.png';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/* ─── Static data ──────────────────────────────────────────────────────────── */
const weeklyData = [
  { day: 'Mon', amount: 12000 },
  { day: 'Tue', amount: 18000 },
  { day: 'Wed', amount: 15000 },
  { day: 'Thu', amount: 24000 },
  { day: 'Fri', amount: 21000 },
  { day: 'Sat', amount: 27000 },
  { day: 'Sun', amount: 16000 },
];

const topItems = [
  { name: 'Chicken Rice', sold: 120, pct: 85, hex: '#f97316' },
  { name: 'Veg Noodles',  sold: 95,  pct: 65, hex: '#3b82f6' },
  { name: 'Creamy Pasta', sold: 60,  pct: 45, hex: '#22c55e' },
  { name: 'Egg Hopper',   sold: 40,  pct: 30, hex: '#a855f7' },
  { name: 'Kottu Rotti',  sold: 28,  pct: 20, hex: '#ec4899' },
];

// used both for on-screen bars and for the Tailwind colour class
const topItemsUI = [
  { ...topItems[0], color: 'bg-orange-500' },
  { ...topItems[1], color: 'bg-blue-500'   },
  { ...topItems[2], color: 'bg-green-500'  },
  { ...topItems[3], color: 'bg-purple-500' },
  { ...topItems[4], color: 'bg-pink-500'   },
];

const tableRows = [
  { id: '#94501', name: 'Chicken Rice', category: 'Rice',    price: 350, sold: 120, revenue: 42000, status: 'Active',    sColor: '#0f6e56', sBg: '#e1f5ee' },
  { id: '#94502', name: 'Veg Noodles',  category: 'Noodles', price: 280, sold: 95,  revenue: 26600, status: 'Active',    sColor: '#0f6e56', sBg: '#e1f5ee' },
  { id: '#94503', name: 'Creamy Pasta', category: 'Pasta',   price: 400, sold: 60,  revenue: 24000, status: 'Active',    sColor: '#0f6e56', sBg: '#e1f5ee' },
  { id: '#94504', name: 'Egg Hopper',   category: 'Hoppers', price: 180, sold: 40,  revenue: 7200,  status: 'Low Stock', sColor: '#854f0b', sBg: '#faeeda' },
  { id: '#94505', name: 'Kottu Rotti',  category: 'Kottu',   price: 320, sold: 28,  revenue: 8960,  status: 'Active',    sColor: '#0f6e56', sBg: '#e1f5ee' },
];

const now        = new Date();
const reportDate = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const reportTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const maxAmount  = Math.max(...weeklyData.map(d => d.amount));

async function waitForImages(root) {
  const images = Array.from(root.querySelectorAll('img'));
  await Promise.all(images.map(image => {
    if (image.complete && image.naturalWidth > 0) return Promise.resolve();
    return new Promise(resolve => {
      const done = () => {
        image.removeEventListener('load', done);
        image.removeEventListener('error', done);
        resolve();
      };
      image.addEventListener('load', done, { once: true });
      image.addEventListener('error', done, { once: true });
    });
  }));
}

/* ─── PDF generation helper ─────────────────────────────────────────────── */
async function buildPDF(printRef) {
  const el = printRef.current;
  if (!el) throw new Error('Print ref not found');

  // Briefly show off-screen element so html2canvas can measure it
  el.style.left       = '0px';
  el.style.visibility = 'visible';
  await new Promise(r => setTimeout(r, 80));
  await waitForImages(el);

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    scrollX: 0,
    scrollY: 0,
    windowWidth: 794,
    logging: false,
  });

  el.style.left       = '-9999px';
  el.style.visibility = 'hidden';

  const PDF_W = 210; // mm  A4 portrait
  const PDF_H = 297;
  const pdf   = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageHeightPx = Math.round((canvas.width * PDF_H) / PDF_W);
  const totalPages   = Math.ceil(canvas.height / pageHeightPx);

  let yOffset   = 0;
  let pageIndex = 0;

  while (yOffset < canvas.height) {
    const sliceH   = Math.min(pageHeightPx, canvas.height - yOffset);
    const sliceMM  = (sliceH * PDF_W) / canvas.width;

    const slice = document.createElement('canvas');
    slice.width  = canvas.width;
    slice.height = sliceH;
    const ctx = slice.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, -yOffset);

    if (pageIndex > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL('image/png', 1.0), 'PNG', 0, 0, PDF_W, sliceMM);

    // Footer on every page
    pdf.setFontSize(7.5);
    pdf.setTextColor(160, 160, 160);
    pdf.text(
      `Downloaded by Facility Manager · ${reportDate} · ${reportTime}`,
      10, PDF_H - 5
    );
    pdf.text(
      `Page ${pageIndex + 1} / ${totalPages}`,
      PDF_W - 10, PDF_H - 5,
      { align: 'right' }
    );

    yOffset   += sliceH;
    pageIndex += 1;
  }

  pdf.save(`meal-sales-report-${now.toISOString().slice(0, 10)}.pdf`);
}

/* ─── Hidden PDF template ─────────────────────────────────────────────────
   Rendered off-screen (left:-9999px). Pixel-perfect match to the
   UniStay facility report PDF: teal header · meta bar · sections · table.
   Width fixed at 794 px (A4 @ 96 dpi). NO Tailwind — plain inline styles.
────────────────────────────────────────────────────────────────────────── */
function PDFTemplate({ printRef }) {
  /* SVG bar chart values */
  const CHART_W   = 714;
  const CHART_H   = 130;
  const BAR_AREA_H = 100;
  const BAR_W     = 56;
  const GAP        = 46;
  const X_START   = 50;
  const PAGE_HEIGHT_PX = Math.round((794 * 297) / 210);

  return (
    <div
      ref={printRef}
      style={{
        position: 'fixed', top: 0, left: '-9999px', zIndex: -1,
        visibility: 'hidden',
        width: 794, fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        background: '#ffffff', color: '#1e293b',
      }}
    >
      {/* ── Teal header ── */}
      <div style={{
        background: 'linear-gradient(135deg,#085041 0%,#1d9e75 55%,#5dcaa5 100%)',
        padding: '18px 32px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            
            background: 'rgba(255,255,255,0.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden',
          }}>
            <img
              src={logo}
              alt="UniStay logo"
              crossOrigin="anonymous"
              style={{ width: 160, height: 60, objectFit: 'contain', display: 'block' }}
            />
          </div>
          
        </div>
        {/* Title */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: '#ffffff', fontSize: 22, fontWeight: 700, letterSpacing: -0.4 }}>
            Meal Sales Report
          </div>
          <div style={{ color: 'rgba(255,255,255,0.78)', fontSize: 13, marginTop: 2 }}>
            Food Service Analytics
          </div>
        </div>
      </div>

      {/* ── Meta bar ── */}
      <div style={{
        borderBottom: '1px solid #e2e8f0', padding: '12px 32px',
        display: 'flex', gap: 0, background: '#fff',
      }}>
        {[
          { label: 'DOWNLOADED BY', value: 'Facility Manager' },
          { label: 'DATE',          value: reportDate         },
          { label: 'TIME',          value: reportTime         },
        ].map((m, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'stretch' }}>
            {i > 0 && <div style={{ width: 1, background: '#e2e8f0', margin: '0 28px' }} />}
            <div>
              <div style={{ fontSize: 10, color: '#94a3b8', letterSpacing: 0.6, marginBottom: 3 }}>{m.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{m.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Body ── */}
      <div style={{ padding: '24px 32px 32px' }}>
        <div style={{ minHeight: PAGE_HEIGHT_PX - 56 }}>
          {/* SUMMARY */}
          <SectionTitle>SUMMARY</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 0 }}>
            {[
              { label: 'Completed', value: '0', color: '#1d9e75' },
              { label: 'Pending', value: '0', color: '#378add' },
              { label: 'In Progress', value: '2', color: '#f97316' },
              { label: 'Completion Rate', value: '0%', color: '#1d9e75' },
            ].map((k, i) => (
              <div key={i} style={{
                border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px',
                textAlign: 'center', background: '#fff',
              }}>
                <div style={{
                  height: 3, borderRadius: 2, background: k.color,
                  marginBottom: 10, marginLeft: -16, marginRight: -16, marginTop: -14,
                  borderTopLeftRadius: 10, borderTopRightRadius: 10,
                }} />
                <div style={{ fontSize: 28, fontWeight: 700, color: k.color, lineHeight: 1 }}>{k.value}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 5 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* MENU BREAKDOWN */}
          <SectionTitle mt={24}>MENU BREAKDOWN</SectionTitle>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '16px 20px', background: '#fff' }}>
            {topItems.map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                marginBottom: i < topItems.length - 1 ? 12 : 0,
              }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', width: 110, flexShrink: 0 }}>
                  {item.name}
                </span>
                <div style={{ flex: 1, background: '#f1f5f9', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${item.pct}%`, height: '100%', background: item.hex, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 11, color: '#64748b', width: 100, textAlign: 'right', fontFamily: 'monospace' }}>
                  {item.sold} sold · {item.pct}%
                </span>
              </div>
            ))}
          </div>

          {/* SALES BY DAY */}
          <SectionTitle mt={24}>SALES BY DAY</SectionTitle>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '16px 20px', background: '#fff' }}>
            <svg width={CHART_W} height={CHART_H + 30} style={{ display: 'block' }}>
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
                const y = BAR_AREA_H - frac * BAR_AREA_H + 10;
                const label = Math.round(frac * maxAmount / 1000) + 'k';
                return (
                  <g key={i}>
                    <line x1={X_START} y1={y} x2={CHART_W} y2={y} stroke="#e2e8f0" strokeWidth="0.8" />
                    <text x={X_START - 4} y={y + 4} fontSize="9" fill="#94a3b8" textAnchor="end">{label}</text>
                  </g>
                );
              })}
              {/* X-axis */}
              <line x1={X_START} y1={BAR_AREA_H + 10} x2={CHART_W} y2={BAR_AREA_H + 10} stroke="#cbd5e1" strokeWidth="1" />
              {/* Bars */}
              {weeklyData.map((d, i) => {
                const x = X_START + 10 + i * (BAR_W + GAP);
                const barH = Math.round((d.amount / maxAmount) * BAR_AREA_H);
                const y = BAR_AREA_H + 10 - barH;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width={BAR_W} height={barH} rx="4" fill="#1d9e75" />
                    <text x={x + BAR_W / 2} y={BAR_AREA_H + 24} fontSize="10" fill="#64748b" textAnchor="middle">{d.day}</text>
                    <text x={x + BAR_W / 2} y={y - 5} fontSize="9" fill="#0f6e56" textAnchor="middle">
                      {(d.amount / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* BY STATUS */}
          <SectionTitle mt={24}>BY STATUS</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
            {[
              { label: 'PENDING', value: 0, color: '#378add' },
              { label: 'ASSIGNED', value: 1, color: '#a855f7' },
              { label: 'IN PROGRESS', value: 1, color: '#f97316' },
              { label: 'COMPLETED', value: 0, color: '#1d9e75' },
              { label: 'CANCELLED', value: 0, color: '#ef4444' },
            ].map((s, i) => (
              <div key={i} style={{
                border: '1px solid #e2e8f0', borderRadius: 10,
                textAlign: 'center', padding: '12px 8px', background: '#fff',
              }}>
                <div style={{
                  height: 3, borderRadius: 2, background: s.color,
                  marginBottom: 10, marginLeft: -8, marginRight: -8, marginTop: -12,
                  borderTopLeftRadius: 10, borderTopRightRadius: 10,
                }} />
                <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 10, color: '#64748b', marginTop: 5, letterSpacing: 0.3 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 32px 32px' }}>
        {/* ITEM TABLE */}
        <SectionTitle mt={24}>ITEM DETAILS</SectionTitle>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'Item', 'Category', 'Price (LKR)', 'Sold', 'Revenue (LKR)', 'Status'].map((h, i) => (
                  <th key={i} style={{
                    padding: '9px 12px', textAlign: i >= 3 && i <= 5 ? 'right' : 'left',
                    fontSize: 10, fontWeight: 700, color: '#64748b',
                    textTransform: 'uppercase', letterSpacing: 0.5,
                    borderBottom: '1px solid #e2e8f0',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                  <td style={{ padding: '10px 12px', color: '#94a3b8', fontFamily: 'monospace', fontSize: 11 }}>{row.id}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#1e293b' }}>{row.name}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{row.category}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', textAlign: 'right' }}>{row.price.toLocaleString()}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', textAlign: 'right' }}>{row.sold}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', textAlign: 'right', fontWeight: 600 }}>{row.revenue.toLocaleString()}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      display: 'inline-block', padding: '2px 9px', borderRadius: 20,
                      fontSize: 10, fontWeight: 700,
                      color: row.sColor, background: row.sBg,
                    }}>{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>{/* /pdf-body */}
    </div>
  );
}

/* Small helper to avoid repeating the section-title inline style */
function SectionTitle({ children, mt = 0 }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      fontSize: 12, fontWeight: 700, color: '#1e293b',
      letterSpacing: 0.5, marginTop: mt, marginBottom: 12,
    }}>
      <div style={{ width: 3, height: 14, background: '#1d9e75', borderRadius: 2 }} />
      {children}
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function MealSales() {
  const [period,       setPeriod]       = useState('week');
  const [hovered,      setHovered]      = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const printRef = useRef(null);

  const handleDownload = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    const toastId = toast.loading('Generating PDF…');
    try {
      await buildPDF(printRef);
      toast.success('Report downloaded!', { id: toastId });
    } catch (err) {
      console.error('PDF error:', err);
      toast.error('Failed to generate PDF.', { id: toastId });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="orange">

      {/* Hidden print template — never seen by users */}
      <PDFTemplate printRef={printRef} />

      {/* ── On-screen UI (existing, unchanged) ────────────────────────────── */}
      <div
        className="meal-sales-page"
        style={{
          backgroundImage:
            `linear-gradient(rgba(255,255,255,0.5),rgba(255,255,255,0.5)),url(${meal1})`,
        }}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Performance Report</h1>
            <p className="text-slate-500 mt-1">Sales insights and menu analytics.</p>
          </div>
          <button
            onClick={handleDownload}
            disabled={isGenerating}
            className="pdf-download-btn"
          >
            {isGenerating
              ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</>
              : <><Download className="w-4 h-4" />Download Report</>}
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { icon: <DollarSign className="w-5 h-5" />, bg: 'bg-green-100 text-green-600',    value: 'LKR 125k',    label: 'Total Revenue',   trend: '+15%' },
            { icon: <ShoppingBag className="w-5 h-5"/>, bg: 'bg-blue-100 text-blue-600',      value: '450',         label: 'Meals Sold' },
            { icon: <Star className="w-5 h-5" />,       bg: 'bg-orange-100 text-orange-600',  value: 'Chicken Rice',label: 'Most Popular' },
            { icon: <Users className="w-5 h-5" />,      bg: 'bg-purple-100 text-purple-600',  value: '28',          label: 'New Subscribers' },
          ].map((s, i) => (
            <div key={i} className="glass-panel p-5">
              <div className="flex justify-between items-start mb-2">
                <div className={`p-2 rounded-lg ${s.bg}`}>{s.icon}</div>
                {s.trend && (
                  <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />{s.trend}
                  </span>
                )}
              </div>
              <div className="text-xl font-bold text-slate-800 leading-tight">{s.value}</div>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Bar chart */}
          <div className="lg:col-span-2 glass-panel p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-bold text-lg text-slate-800">Weekly Sales Trend</h3>
              <select
                value={period}
                onChange={e => setPeriod(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-500 font-bold focus:outline-none"
              >
                <option value="week">Last 7 Days</option>
                <option value="month">Last Month</option>
              </select>
            </div>
            <div className="flex items-end justify-between gap-2 h-44">
              {weeklyData.map((d, i) => {
                const h = Math.round((d.amount / maxAmount) * 100);
                return (
                  <div
                    key={d.day}
                    className="flex-1 flex flex-col items-center gap-2 cursor-pointer"
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {hovered === i && (
                      <div
                        className="text-[10px] font-bold text-white px-2 py-1 rounded-lg whitespace-nowrap"
                        style={{ background: 'linear-gradient(135deg,#ea580c,#c2410c)' }}
                      >
                        LKR {(d.amount / 1000).toFixed(0)}k
                      </div>
                    )}
                    <div
                      className="w-full rounded-t-lg transition-all duration-300"
                      style={{
                        height: `${h}%`,
                        background: hovered === i
                          ? 'linear-gradient(180deg,#ea580c,#c2410c)'
                          : 'linear-gradient(180deg,#fb923c,#f97316)',
                      }}
                    />
                    <span className="text-xs font-bold text-slate-500">{d.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Menu performance */}
          <div className="glass-panel p-8">
            <h3 className="font-bold text-lg text-slate-800 mb-6">Menu Performance</h3>
            <div className="space-y-5">
              {topItemsUI.map((item, i) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-bold text-slate-700 flex items-center gap-2">
                      {i === 0 && <span className="text-xs">🏆</span>}
                      {item.name}
                    </span>
                    <span className="text-slate-500 font-mono text-xs">{item.sold} Sold</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className={`h-2 rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition">
              View Full Menu Stats
            </button>
          </div>

        </div>
      </div>

    </DashboardLayout>
  );
}
