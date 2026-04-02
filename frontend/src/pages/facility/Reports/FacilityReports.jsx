import './FacilityReports.css';
import { useState, useEffect } from 'react';
import { CheckCircle2, Clock, TrendingUp, Download, X, BarChart3, Star } from 'lucide-react';
import DashboardLayout from 'components/layout/DashboardLayout/DashboardLayout';
import { navItems } from '../facilityNav';
import { serviceAPI } from 'services/api';
import toast from 'react-hot-toast';

const imgToBase64 = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });

const LOGO_SRC = '/logo.png';
const accentStyle = { background: 'linear-gradient(135deg,#0f766e,#0d9488)' };

export default function FacilityReports() {
  const [requests, setRequests]           = useState([]);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    serviceAPI.getAll().then(r => setRequests(r.data.data || [])).catch(() => {});
  }, []);

  const total     = requests.length || 1;
  const completed = requests.filter(r => r.status === 'completed').length;
  const pending   = requests.filter(r => r.status === 'pending').length;
  const active    = requests.filter(r => r.status === 'in_progress' || r.status === 'assigned').length;

  const byType     = { cleaning: 0, maintenance: 0, laundry: 0 };
  const byStatus   = { pending: 0, assigned: 0, in_progress: 0, completed: 0, cancelled: 0 };
  const byPriority = { urgent: 0, high: 0, medium: 0, low: 0 };
  requests.forEach(r => {
    if (byType[r.type]         !== undefined) byType[r.type]++;
    if (byStatus[r.status]     !== undefined) byStatus[r.status]++;
    if (byPriority[r.priority] !== undefined) byPriority[r.priority]++;
  });

  const typeBreakdown = [
    { name: 'Cleaning',    count: byType.cleaning,    pct: Math.round(byType.cleaning    / total * 100), color: 'bg-blue-500'   },
    { name: 'Maintenance', count: byType.maintenance,  pct: Math.round(byType.maintenance / total * 100), color: 'bg-orange-500' },
    { name: 'Laundry',     count: byType.laundry,      pct: Math.round(byType.laundry     / total * 100), color: 'bg-purple-500' },
  ];

  const dayMap = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
  const byDay  = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
  requests.forEach(r => { const d = dayMap[new Date(r.createdAt).getDay()]; if (d) byDay[d]++; });
  const maxDay = Math.max(...Object.values(byDay), 1);

  // ── PDF Download ────────────────────────────────────────────────────────
  const handleDownload = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

      const pageW  = doc.internal.pageSize.getWidth();
      const pageH  = doc.internal.pageSize.getHeight();
      const margin = 48;
      const inner  = pageW - margin * 2;
      let   y      = 0;

      // ── colour palette ──────────────────────────────────────────────────
      const teal     = [13,  148, 136];
      const slate900 = [15,   23,  42];
      const slate700 = [51,   65,  85];
      const slate500 = [100, 116, 139];
      const slate300 = [203, 213, 225];
      const slate100 = [241, 245, 249];
      const slate50  = [248, 250, 252];
      const white    = [255, 255, 255];

      // ── section heading helper ──────────────────────────────────────────
      const section = (label) => {
        y += 28;
        doc.setFillColor(...teal);
        doc.rect(margin, y, 3, 14, 'F');
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...slate900);
        doc.text(label.toUpperCase(), margin + 10, y + 11);
        doc.setDrawColor(...slate300);
        doc.setLineWidth(0.4);
        doc.line(margin + 10, y + 18, margin + inner, y + 18);
        y += 30;
      };

      const logob64 = await imgToBase64(LOGO_SRC);

      // ── HEADER ──────────────────────────────────────────────────────────
      doc.setFillColor(...teal);
      doc.rect(0, 0, pageW, 90, 'F');

      const LOGO_H = 32, LOGO_W = LOGO_H * 4.1;
      if (logob64) {
        doc.addImage(logob64, 'PNG', margin, (90 - LOGO_H) / 2, LOGO_W, LOGO_H);
      } else {
        doc.setFontSize(20); doc.setFont('helvetica', 'bold');
        doc.setTextColor(...white);
        doc.text('UniStay', margin, 52);
      }

      doc.setTextColor(...white);
      doc.setFontSize(19);
      doc.setFont('helvetica', 'bold');
      doc.text('Performance Report', pageW - margin, 42, { align: 'right' });
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(179, 236, 232);
      doc.text('Facility Service Analytics', pageW - margin, 58, { align: 'right' });

      y = 112;

      // ── DOWNLOADED-BY BANNER ────────────────────────────────────────────
      const now          = new Date();
      const downloadedBy = 'Facility Manager'; // 🔧 swap with auth user name
      const dateStr      = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      const timeStr      = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      doc.setFillColor(...slate50);
      doc.setDrawColor(...slate300);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, inner, 54, 6, 6, 'FD');

      // left teal accent stripe
      doc.setFillColor(...teal);
      doc.roundedRect(margin, y, 4, 54, 3, 3, 'F');
      doc.rect(margin + 1, y, 3, 54, 'F');

      const col3 = inner / 3;

      const infoCol = (label, value, offsetX) => {
        doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(...slate500);
        doc.text(label, margin + offsetX, y + 20);
        doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate900);
        doc.text(value, margin + offsetX, y + 38);
      };

      infoCol('DOWNLOADED BY', downloadedBy, 16);

      doc.setDrawColor(...slate300); doc.setLineWidth(0.4);
      doc.line(margin + col3, y + 10, margin + col3, y + 44);

      infoCol('DATE', dateStr, col3 + 14);

      doc.line(margin + col3 * 2, y + 10, margin + col3 * 2, y + 44);

      infoCol('TIME', timeStr, col3 * 2 + 14);

      y += 70;

      // ── KPI CARDS ───────────────────────────────────────────────────────
      section('Summary');

      const kpis = [
        { label: 'Completed',       value: String(completed),                         color: [34, 197, 94]  },
        { label: 'Pending',         value: String(pending),                           color: [59, 130, 246] },
        { label: 'In Progress',     value: String(active),                            color: [249, 115, 22] },
        { label: 'Completion Rate', value: `${Math.round(completed / total * 100)}%`, color: teal           },
      ];
      const cardW = (inner - 12 * 3) / 4;
      const cardH = 68;

      kpis.forEach((kpi, i) => {
        const x = margin + i * (cardW + 12);
        doc.setFillColor(...white);
        doc.setDrawColor(...slate300);
        doc.setLineWidth(0.5);
        doc.roundedRect(x, y, cardW, cardH, 6, 6, 'FD');
        // top colour stripe
        doc.setFillColor(...kpi.color);
        doc.roundedRect(x, y, cardW, 5, 3, 3, 'F');
        doc.rect(x, y + 2, cardW, 3, 'F');
        // value
        doc.setFontSize(24); doc.setFont('helvetica', 'bold');
        doc.setTextColor(...kpi.color);
        doc.text(kpi.value, x + cardW / 2, y + 40, { align: 'center' });
        // label
        doc.setFontSize(8); doc.setFont('helvetica', 'normal');
        doc.setTextColor(...slate500);
        doc.text(kpi.label, x + cardW / 2, y + 56, { align: 'center' });
      });
      y += cardH + 8;

      // ── SERVICE BREAKDOWN ────────────────────────────────────────────────
      section('Service Breakdown');

      const typeColors = {
        Cleaning:    [59,  130, 246],
        Maintenance: [249, 115,  22],
        Laundry:     [168,  85, 247],
      };

      typeBreakdown.forEach((t, i) => {
        const rowY = y + i * 40;
        doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate700);
        doc.text(t.name, margin, rowY + 11);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(...slate500);
        doc.text(`${t.count} requests · ${t.pct}%`, pageW - margin, rowY + 11, { align: 'right' });
        // track
        doc.setFillColor(...slate100);
        doc.roundedRect(margin, rowY + 17, inner, 10, 5, 5, 'F');
        // fill
        const fillW = Math.max(10, inner * t.pct / 100);
        doc.setFillColor(...(typeColors[t.name] || teal));
        doc.roundedRect(margin, rowY + 17, fillW, 10, 5, 5, 'F');
      });
      y += typeBreakdown.length * 40 + 4;

      // ── REQUESTS BY DAY ──────────────────────────────────────────────────
      section('Requests by Day');

      const barH = 80;
      const barW = inner / 7 - 8;

      Object.entries(byDay).forEach(([day, count], i) => {
        const x    = margin + i * (barW + 8);
        const fill = Math.max(6, Math.round((count / maxDay) * barH));

        doc.setFillColor(...slate100);
        doc.roundedRect(x, y, barW, barH, 4, 4, 'F');
        doc.setFillColor(...teal);
        doc.roundedRect(x, y + barH - fill, barW, fill, 4, 4, 'F');

        doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate700);
        doc.text(String(count), x + barW / 2, y - 5, { align: 'center' });
        doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate500);
        doc.text(day, x + barW / 2, y + barH + 14, { align: 'center' });
      });
      y += barH + 36;

      // ── BY STATUS ────────────────────────────────────────────────────────
      section('By Status');

      const statusEntries = Object.entries(byStatus);
      const sCardW = (inner - 8 * (statusEntries.length - 1)) / statusEntries.length;
      const statusColors = {
        pending:     [59,  130, 246],
        assigned:    [168,  85, 247],
        in_progress: [249, 115,  22],
        completed:   [34,  197,  94],
        cancelled:   [239,  68,  68],
      };

      statusEntries.forEach(([status, count], i) => {
        const x   = margin + i * (sCardW + 8);
        const col = statusColors[status] || teal;
        doc.setFillColor(...white);
        doc.setDrawColor(...slate300);
        doc.setLineWidth(0.5);
        doc.roundedRect(x, y, sCardW, 60, 6, 6, 'FD');
        doc.setFillColor(...col);
        doc.roundedRect(x, y, sCardW, 5, 3, 3, 'F');
        doc.rect(x, y + 2, sCardW, 3, 'F');
        doc.setFontSize(20); doc.setFont('helvetica', 'bold'); doc.setTextColor(...col);
        doc.text(String(count), x + sCardW / 2, y + 34, { align: 'center' });
        doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(...slate500);
        doc.text(status.replace('_', ' ').toUpperCase(), x + sCardW / 2, y + 50, { align: 'center' });
      });
      y += 76;

      // ── BY PRIORITY ──────────────────────────────────────────────────────
      section('By Priority');

      const priColors = {
        urgent: [239,  68,  68],
        high:   [249, 115,  22],
        medium: [234, 179,   8],
        low:    [ 34, 197,  94],
      };
      const priEntries = Object.entries(byPriority);
      priEntries.forEach(([pri, count], idx) => {
        const rowY = y + idx * 36;
        const col  = priColors[pri] || teal;
        const pct  = Math.round(count / total * 100);

        // pill label
        doc.setFillColor(...col);
        doc.roundedRect(margin, rowY + 2, 54, 16, 8, 8, 'F');
        doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...white);
        doc.text(pri.toUpperCase(), margin + 27, rowY + 13, { align: 'center' });

        // bar track
        doc.setFillColor(...slate100);
        doc.roundedRect(margin + 62, rowY + 5, inner - 62 - 36, 10, 5, 5, 'F');
        const fillW = Math.max(8, (inner - 62 - 36) * pct / 100);
        doc.setFillColor(...col);
        doc.roundedRect(margin + 62, rowY + 5, fillW, 10, 5, 5, 'F');

        // count & pct
        doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate700);
        doc.text(String(count), pageW - margin - 26, rowY + 13, { align: 'right' });
        doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(...slate500);
        doc.text(`${pct}%`, pageW - margin, rowY + 13, { align: 'right' });
      });
      y += priEntries.length * 36 + 4;

      // ── ALL REQUESTS TABLE ───────────────────────────────────────────────
      if (requests.length > 0) {
        section('All Requests');

        const cols  = ['#', 'Title', 'Type', 'Student', 'Priority', 'Status', 'Date'];
        const colWs = [38, 128, 62, 100, 56, 62, 68];
        const rowH  = 22;
        const FOOTER_SAFE = 52;

        if (y + rowH > pageH - FOOTER_SAFE) { doc.addPage(); y = margin; }

        // header
        doc.setFillColor(...teal);
        doc.roundedRect(margin, y, inner, rowH, 4, 4, 'F');
        doc.rect(margin, y + rowH / 2, inner, rowH / 2, 'F');
        doc.setTextColor(...white);
        doc.setFontSize(8); doc.setFont('helvetica', 'bold');
        let cx = margin + 8;
        cols.forEach((col) => { doc.text(col, cx, y + 14); cx += colWs[cols.indexOf(col)]; });
        y += rowH;

        requests.forEach((r, idx) => {
          if (y + rowH > pageH - FOOTER_SAFE) { doc.addPage(); y = margin; }

          doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255);
          doc.rect(margin, y, inner, rowH, 'F');

          doc.setTextColor(...slate700);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          cx = margin + 8;

          const cells = [
            `#${(r._id || '').slice(-5)}`,
            (r.title    || '—').slice(0, 22),
            (r.type     || '—'),
            `${r.student?.firstName || ''} ${r.student?.lastName || ''}`.trim().slice(0, 16) || '—',
            (r.priority || '—'),
            (r.status   || '—').replace('_', ' '),
            new Date(r.createdAt).toLocaleDateString(),
          ];
          cells.forEach((cell, i) => {
            const txt = doc.splitTextToSize(String(cell), colWs[i] - 6)[0] || '';
            doc.text(txt, cx, y + 14);
            cx += colWs[i];
          });

          doc.setDrawColor(...slate100);
          doc.setLineWidth(0.4);
          doc.line(margin, y + rowH, margin + inner, y + rowH);
          y += rowH;
        });
      }

      // ── FOOTER on every page ─────────────────────────────────────────────
      const FOOTER_H   = 36;
      const totalPages = doc.internal.getNumberOfPages();

      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);

        doc.setFillColor(...slate50);
        doc.rect(0, pageH - FOOTER_H, pageW, FOOTER_H, 'F');

        doc.setFillColor(...teal);
        doc.rect(0, pageH - FOOTER_H, pageW, 2, 'F');

        doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...slate500);
        doc.text(
          `Downloaded by ${downloadedBy}  ·  ${dateStr}  ·  ${timeStr}`,
          margin,
          pageH - FOOTER_H / 2 + 4,
        );

        doc.setFontSize(7.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...slate700);
        doc.text(
          `Page ${p} / ${totalPages}`,
          pageW - margin,
          pageH - FOOTER_H / 2 + 4,
          { align: 'right' },
        );
      }

      doc.save(`facility-report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF. Make sure jspdf is installed.');
    }
  };

  // ── UI ──────────────────────────────────────────────────────────────────
  const Bar = ({ day, count }) => {
    const h = Math.max(8, Math.round((count / maxDay) * 100));
    return (
      <div className="flex flex-col items-center gap-1 flex-1">
        <span className="text-xs font-bold text-slate-600">{count}</span>
        <div className="w-full bg-slate-100 rounded-t-lg flex items-end" style={{ height: 80 }}>
          <div
            className="w-full rounded-t-lg transition-all"
            style={{ height: `${h}%`, background: 'linear-gradient(180deg,#0d9488,#0f766e)' }}
          />
        </div>
        <span className="text-xs text-slate-400 font-bold">{day}</span>
      </div>
    );
  };

  return (
    <DashboardLayout navItems={navItems} accentColor="teal">
      <div className="facility-reports-bg">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Performance Report</h1>
          <p className="text-slate-500 mt-1">Service analytics for all requests.</p>
        </div>
        <button
          onClick={handleDownload}
          className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 shadow-sm text-sm flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Download PDF
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { icon: <CheckCircle2 className="w-5 h-5" />, bg: 'bg-green-100 text-green-600',   value: completed,                            label: 'Completed'       },
          { icon: <Clock        className="w-5 h-5" />, bg: 'bg-blue-100 text-blue-600',     value: pending,                              label: 'Pending'         },
          { icon: <TrendingUp   className="w-5 h-5" />, bg: 'bg-orange-100 text-orange-600', value: active,                               label: 'In Progress'     },
          { icon: <Star         className="w-5 h-5" />, bg: 'bg-teal-100 text-teal-600',     value: `${Math.round(completed/total*100)}%`, label: 'Completion Rate' },
        ].map((s, i) => (
          <div key={i} className="glass-panel p-5">
            <div className={`p-2 rounded-lg w-fit mb-2 ${s.bg}`}>{s.icon}</div>
            <div className="text-2xl font-bold text-slate-800">{s.value}</div>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-panel p-6">
          <h3 className="font-bold text-slate-800 mb-4">Requests by Day</h3>
          <div className="flex items-end gap-2 h-28">
            {Object.entries(byDay).map(([day, count]) => (
              <Bar key={day} day={day} count={count} />
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800">Service Breakdown</h3>
            <button
              onClick={() => setShowAnalytics(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition"
              style={accentStyle}
            >
              <BarChart3 className="w-3.5 h-3.5" /> Full Analytics
            </button>
          </div>
          <div className="space-y-4">
            {typeBreakdown.map(t => (
              <div key={t.name}>
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span className="text-slate-700">{t.name}</span>
                  <span className="text-slate-500">{t.count} · {t.pct}%</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full">
                  <div className={`h-2.5 ${t.color} rounded-full`} style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Analytics Modal */}
      {showAnalytics && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={() => setShowAnalytics(false)} />
          <div className="fixed inset-4 md:inset-10 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Full Service Analytics</h2>
                <p className="text-sm text-slate-500">{total - 1} total requests</p>
              </div>
              <button onClick={() => setShowAnalytics(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Service Type</h4>
                <div className="space-y-4">
                  {typeBreakdown.map(t => (
                    <div key={t.name}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-bold text-slate-700">{t.name}</span>
                        <span className="font-bold text-slate-500">{t.count}</span>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full">
                        <div className={`h-3 ${t.color} rounded-full`} style={{ width: `${t.pct}%` }} />
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{t.pct}%</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Status</h4>
                <div className="space-y-3">
                  {Object.entries(byStatus).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <span className="text-sm font-semibold text-slate-700 capitalize">{status.replace('_', ' ')}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold text-slate-900">{count}</span>
                        <span className="text-xs text-slate-400">{Math.round(count / total * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel p-5">
                <h4 className="font-bold text-slate-800 mb-4">By Priority</h4>
                <div className="space-y-3">
                  {[
                    { key: 'urgent', color: 'bg-red-500'    },
                    { key: 'high',   color: 'bg-orange-500' },
                    { key: 'medium', color: 'bg-yellow-500' },
                    { key: 'low',    color: 'bg-green-500'  },
                  ].map(({ key, color }) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1 capitalize">
                        <span className="font-bold text-slate-700">{key}</span>
                        <span className="font-bold">{byPriority[key]}</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full">
                        <div className={`h-2.5 ${color} rounded-full`} style={{ width: `${Math.round(byPriority[key] / total * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="md:col-span-3 glass-panel overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-white/50">
                  <h4 className="font-bold text-slate-800">All Requests</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-400 uppercase">
                      <tr>
                        {['Title', 'Type', 'Student', 'Priority', 'Status', 'Date'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-bold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requests.map(r => (
                        <tr key={r._id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-slate-800">{r.title}</td>
                          <td className="px-4 py-3 capitalize text-slate-600">{r.type}</td>
                          <td className="px-4 py-3 text-slate-600">{r.student?.firstName} {r.student?.lastName}</td>
                          <td className="px-4 py-3 capitalize">
                            <span className={`badge ${r.priority === 'urgent' || r.priority === 'high' ? 'badge-red' : 'badge-orange'}`}>{r.priority}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-bold text-slate-600 capitalize">{r.status?.replace('_', ' ')}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      </div>
    </DashboardLayout>
  );
}