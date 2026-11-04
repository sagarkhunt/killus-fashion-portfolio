import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Eye,
  UserCheck,
  UserPlus,
  RefreshCw,
  RotateCcw,
  Download,
  Calendar,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  Compass,
  ArrowUpRight,
  Info,
  Shield,
  ArrowLeft,
  Activity,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import {
  getDetailedAnalytics,
  fetchVisitorStatsFromCloud,
  simulateTestCustomerVisit,
  exportAnalyticsCSV,
  resetAllVisitorDataToZero,
  DetailedAnalyticsReport,
  isAdminSession,
} from '../services/visitorService';

export const VisitorAnalyticsPage: React.FC = () => {
  const { setCurrentPage, isAdmin } = useShop();

  const [timeframe, setTimeframe] = useState<'yesterday' | 'last7' | 'last30' | 'custom'>('last7');
  const [metricView, setMetricView] = useState<'visits' | 'pageViews' | 'unique'>('visits');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Fetch report data based on selected timeframe
  const [report, setReport] = useState<DetailedAnalyticsReport>(() =>
    getDetailedAnalytics('last7')
  );

  const refreshData = useCallback(async (showToast = true) => {
    setIsRefreshing(true);
    try {
      await fetchVisitorStatsFromCloud();
      const updated = getDetailedAnalytics(
        timeframe,
        timeframe === 'custom' && customStart && customEnd ? { start: customStart, end: customEnd } : undefined
      );
      setReport(updated);
      if (showToast) {
        setStatusToast('✓ Analytics synchronized with latest cloud data!');
        setTimeout(() => setStatusToast(null), 3000);
      }
    } catch (err) {
      // fallback to local report
      setReport(getDetailedAnalytics(timeframe));
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  }, [timeframe, customStart, customEnd]);

  // Sync on timeframe change
  useEffect(() => {
    const updated = getDetailedAnalytics(
      timeframe,
      timeframe === 'custom' && customStart && customEnd ? { start: customStart, end: customEnd } : undefined
    );
    setReport(updated);
  }, [timeframe, customStart, customEnd]);

  // Auto-refresh every 6 seconds while on analytics page
  useEffect(() => {
    if (!isAdmin && !isAdminSession()) return;
    refreshData(false);
    const interval = setInterval(() => {
      refreshData(false);
    }, 6000);

    const handleVisitorUpdate = () => {
      setReport(getDetailedAnalytics(timeframe));
    };
    window.addEventListener('killus-visitor-updated', handleVisitorUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('killus-visitor-updated', handleVisitorUpdate);
    };
  }, [refreshData, timeframe]);

  // Security gate: Ensure unauthorized visitors cannot view the analytics dashboard
  if (!isAdmin && !isAdminSession()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-gray-200 shadow-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h2 className="text-xl font-display font-black text-gray-900 mb-2">
            Administrator Access Required
          </h2>
          <p className="text-sm text-gray-500 mb-6 font-sans">
            The Visitor Analytics Dashboard is restricted to verified store administrators. Please navigate with your administrator key.
          </p>
          <button
            onClick={() => setCurrentPage('home')}
            className="px-6 py-2.5 bg-killus-black hover:bg-black text-white text-xs font-display font-bold rounded-full transition-all"
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  // Handle test simulation
  const handleSimulate = async (device: 'mobile' | 'desktop', browser: 'safari' | 'chrome') => {
    setIsRefreshing(true);
    setStatusToast(`Simulating 1 ${device} (${browser}) visitor...`);
    await simulateTestCustomerVisit({ device, browser });
    refreshData(false);
    setStatusToast(`✓ +1 ${device.toUpperCase()} visit recorded to live cloud!`);
    setTimeout(() => setStatusToast(null), 3000);
  };

  const handleCustomApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (customStart && customEnd) {
      setTimeframe('custom');
      setShowCustomModal(false);
      refreshData(true);
    }
  };

  // Reset all analytics and visitor metrics to 0
  const handleResetToZero = async () => {
    setIsRefreshing(true);
    setStatusToast('Resetting all analytics and counters to ZERO...');
    await resetAllVisitorDataToZero();
    setReport(getDetailedAnalytics(timeframe));
    setTimeout(() => {
      setIsRefreshing(false);
      setStatusToast('✓ All visitor counters and analytics successfully reset to ZERO (0)!');
      setTimeout(() => setStatusToast(null), 3500);
    }, 300);
  };

  // SVG Chart Calculations (Crisp Line Chart matching the uploaded reference image)
  const chartData = useMemo(() => {
    const pts = report.points;
    const width = 1000;
    const height = 300;
    const padX = 50;
    const padY = 40;
    const chartW = width - padX * 2;
    const chartH = height - padY * 2;

    if (pts.length === 0) {
      return { path: '', area: '', coords: [], maxY: 30, yTicks: [0, 10, 20, 30], width, height, padX, padY, chartH };
    }

    const values = pts.map((p) => {
      if (metricView === 'pageViews') return p.pageViews;
      if (metricView === 'unique') return p.unique;
      return p.visits;
    });

    const maxVal = Math.max(...values, 0);
    // Scale: When 0, maintain standard 0, 10, 20, 30 scale matching reference image
    const maxY = maxVal > 0 ? Math.max(Math.ceil(maxVal / 10) * 10, 30) : 30;
    const yTicks = [0, 10, 20, 30];

    const coords = pts.map((p, i) => {
      const val = metricView === 'pageViews' ? p.pageViews : metricView === 'unique' ? p.unique : p.visits;
      const x = padX + (i / Math.max(pts.length - 1, 1)) * chartW;
      const y = padY + chartH - (val / maxY) * chartH;
      return { x, y, val, point: p };
    });

    // Generate clean line chart path matching the reference image
    let d = '';
    if (coords.length > 0) {
      d = `M ${coords[0].x} ${coords[0].y}`;
      for (let i = 1; i < coords.length; i++) {
        d += ` L ${coords[i].x} ${coords[i].y}`;
      }
    }

    // Closed area for subtle blue gradient fill underneath line
    const area = coords.length > 0
      ? `${d} L ${coords[coords.length - 1].x} ${padY + chartH} L ${coords[0].x} ${padY + chartH} Z`
      : '';

    return { path: d, area, coords, maxY, yTicks, width, height, padX, padY, chartH };
  }, [report.points, metricView]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 pt-24 pb-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ── TOP BREADCRUMB & DASHBOARD HEADER ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setCurrentPage('products')}
                className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-gray-500 hover:text-[#E11D48] transition-colors"
              >
                <ArrowLeft size={14} />
                <span>Back to Store Catalog</span>
              </button>
              <span className="text-gray-300">•</span>
              <span className="text-[10px] font-display font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Real-Time Tracking
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-gray-900 tracking-tight">
              Business Dashboard
            </h1>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleResetToZero}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100/90 text-rose-700 text-xs font-display font-bold rounded-xl border border-rose-200 shadow-xs transition-all cursor-pointer"
              title="Reset all visitors and metrics to zero (0)"
            >
              <RotateCcw size={13} className="text-rose-600" />
              <span>Reset to 0</span>
            </button>

            <button
              onClick={() => refreshData(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-gray-50 text-gray-700 text-xs font-display font-bold rounded-xl border border-gray-200 shadow-xs transition-all cursor-pointer"
              title="Pull latest live statistics"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-[#E11D48]' : ''} />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>

            <button
              onClick={() => exportAnalyticsCSV(report)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-gray-50 text-gray-700 text-xs font-display font-bold rounded-xl border border-gray-200 shadow-xs transition-all cursor-pointer"
              title="Download CSV report"
            >
              <Download size={13} className="text-gray-500" />
              <span>Export CSV</span>
            </button>

            <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-gray-200">
              <button
                onClick={() => handleSimulate('mobile', 'safari')}
                className="px-2.5 py-1.5 text-[11px] font-display font-bold text-amber-700 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 rounded-lg transition-colors cursor-pointer"
                title="Simulate +1 Mobile Visit"
              >
                +1 Mobile
              </button>
              <button
                onClick={() => handleSimulate('desktop', 'chrome')}
                className="px-2.5 py-1.5 text-[11px] font-display font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100/80 border border-cyan-200 rounded-lg transition-colors cursor-pointer"
                title="Simulate +1 Desktop Visit"
              >
                +1 Desktop
              </button>
            </div>
          </div>
        </div>

        {/* Status Toast */}
        {statusToast && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-2xl text-xs flex items-center gap-2 font-bold animate-fade-in shadow-xs">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{statusToast}</span>
          </div>
        )}

        {/* ── MAIN BUSINESS OVERVIEW CARD (MATCHING UPLOADED IMAGE) ── */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden mb-8">
          
          {/* Card Top: Title, Date Subtitle, and Date Filter Tabs */}
          <div className="p-6 sm:p-8 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100">
            <div>
              <h2 className="text-lg sm:text-xl font-display font-black text-gray-900 leading-tight">
                Business Overview
              </h2>
              <p className="text-xs font-semibold text-gray-500 mt-1">
                {report.dateRangeLabel}
              </p>
            </div>

            {/* Segmented Filter Buttons (Exactly like screenshot) */}
            <div className="inline-flex items-center p-1 bg-white border border-gray-200 rounded-xl shadow-xs text-xs font-display font-bold">
              <button
                onClick={() => setTimeframe('yesterday')}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                  timeframe === 'yesterday'
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Yesterday
              </button>

              <button
                onClick={() => setTimeframe('last7')}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                  timeframe === 'last7'
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Last 7 Days
              </button>

              <button
                onClick={() => setTimeframe('last30')}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                  timeframe === 'last30'
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Last 30 Days
              </button>

              <button
                onClick={() => setShowCustomModal(true)}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  timeframe === 'custom'
                    ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Calendar size={12} />
                <span>Custom Date</span>
              </button>
            </div>
          </div>

          {/* ── THE CHART CONTAINER (MATCHING IMAGE) ── */}
          <div className="p-6 sm:p-8 pt-6">
            <div className="rounded-2xl border border-gray-150 bg-white p-5 sm:p-6 shadow-xs">
              
              {/* Inner Chart Header: Title and Metric Toggle (Orders / Sales style in screenshot) */}
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-display font-black text-gray-900">
                    {metricView === 'visits' ? 'Visitor Traffic' : metricView === 'pageViews' ? 'Page Views' : 'Unique Visitors'}
                  </h3>
                  <span className="text-[11px] font-sans text-gray-400">
                    ({report.points.length} points plotted)
                  </span>
                </div>

                {/* Metric Selector Toggle (Orders | Sales segmented pill in image) */}
                <div className="inline-flex items-center p-1 bg-white border border-gray-200 rounded-xl shadow-xs text-xs font-display font-bold">
                  <button
                    onClick={() => setMetricView('visits')}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                      metricView === 'visits'
                        ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Visitors
                  </button>
                  <button
                    onClick={() => setMetricView('pageViews')}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                      metricView === 'pageViews'
                        ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Page Views
                  </button>
                  <button
                    onClick={() => setMetricView('unique')}
                    className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                      metricView === 'unique'
                        ? 'bg-[#EEF2FF] text-[#4F46E5] font-black'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Unique
                  </button>
                </div>
              </div>

              {/* Responsive SVG Smooth Line Chart */}
              <div className="relative w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                  className="w-full h-64 sm:h-80 select-none"
                  preserveAspectRatio="none"
                >
                  <defs>
                    {/* Linear gradient matching blue fill in screenshot */}
                    <linearGradient id="visitorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
                      <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.00" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines & Y-Axis Labels */}
                  {chartData.yTicks.map((val, idx) => {
                    const yPos = chartData.padY + chartData.chartH - (val / chartData.maxY) * chartData.chartH;
                    return (
                      <g key={idx}>
                        <line
                          x1={chartData.padX}
                          y1={yPos}
                          x2={chartData.width - chartData.padX}
                          y2={yPos}
                          stroke="#F1F5F9"
                          strokeWidth="1.5"
                          strokeDasharray={val === 0 ? 'none' : '4 4'}
                        />
                        <text
                          x={chartData.padX - 12}
                          y={yPos + 4}
                          textAnchor="end"
                          className="text-[11px] font-sans fill-gray-400 font-medium"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient Area Fill */}
                  {chartData.area && (
                    <path d={chartData.area} fill="url(#visitorGradient)" />
                  )}

                  {/* Blue Smooth Curve Stroke */}
                  {chartData.path && (
                    <path
                      d={chartData.path}
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-all duration-300"
                    />
                  )}

                  {/* Interactive Nodes & Tooltip hover trigger */}
                  {chartData.coords.map((c, i) => {
                    const isHovered = hoveredIndex === i;
                    return (
                      <g key={i}>
                        {/* Node circle */}
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={isHovered ? 7 : 4.5}
                          fill="#3B82F6"
                          stroke="#FFFFFF"
                          strokeWidth={isHovered ? 3 : 2}
                          className="transition-all duration-150 cursor-pointer"
                        />
                        {/* Invisible larger hover hit area */}
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={20}
                          fill="transparent"
                          onMouseEnter={() => setHoveredIndex(i)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          className="cursor-pointer"
                        />
                        {/* X-Axis Date Labels matching screenshot */}
                        <text
                          x={c.x}
                          y={chartData.height - 12}
                          textAnchor="middle"
                          className={`text-[11px] font-sans ${
                            isHovered ? 'fill-gray-900 font-bold' : 'fill-gray-400 font-medium'
                          }`}
                        >
                          {c.point.displayDate}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Floating Interactive Hover Tooltip */}
                {hoveredIndex !== null && chartData.coords[hoveredIndex] && (
                  <div
                    className="absolute z-20 pointer-events-none bg-gray-900/95 text-white p-3 rounded-2xl shadow-xl text-xs font-sans border border-gray-700/50 backdrop-blur-md animate-fade-in min-w-[160px]"
                    style={{
                      left: `${(chartData.coords[hoveredIndex].x / chartData.width) * 100}%`,
                      top: `${Math.max(10, (chartData.coords[hoveredIndex].y / chartData.height) * 100 - 45)}%`,
                      transform: 'translate(-50%, -100%)',
                    }}
                  >
                    <p className="font-display font-black text-amber-300 pb-1 border-b border-white/10 mb-1.5 flex items-center justify-between">
                      <span>{chartData.coords[hoveredIndex].point.displayDate}</span>
                      <span className="text-[10px] text-gray-400 font-normal">
                        {chartData.coords[hoveredIndex].point.dayLabel}
                      </span>
                    </p>
                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-gray-300">Total Visits:</span>
                        <strong className="text-cyan-300">{chartData.coords[hoveredIndex].point.visits}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Unique Visitors:</span>
                        <strong className="text-purple-300">{chartData.coords[hoveredIndex].point.unique}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Page Views:</span>
                        <strong className="text-emerald-300">{chartData.coords[hoveredIndex].point.pageViews}</strong>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-white/10 text-[10px] text-gray-400">
                        <span>New / Return:</span>
                        <span>
                          {chartData.coords[hoveredIndex].point.newVisitors} / {chartData.coords[hoveredIndex].point.returningVisitors}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── 6 SUMMARY CARDS ROW (EXACTLY MATCHING BOTTOM OF SCREENSHOT) ── */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0 mt-6 border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-xs divide-y md:divide-y-0 md:divide-x divide-gray-200">
              
              {/* Card 1: Total Views */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>Total Views</span>
                    <span title="Total website pageviews recorded">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    {report.totalPageViews.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className={`mt-2.5 flex items-center gap-1 text-[11px] font-bold ${
                  report.totalPageViews > 0 ? 'text-emerald-600' : 'text-gray-400'
                }`}>
                  <ArrowUpRight size={13} className="shrink-0" />
                  <span>{report.trends.pageViews}.0%</span>
                </div>
              </div>

              {/* Card 2: Total Visitors */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>Total Visitors</span>
                    <span title="Total sessions across all browsers and devices">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    {report.totalVisits.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className={`mt-2.5 flex items-center gap-1 text-[11px] font-bold ${
                  report.totalVisits > 0 ? 'text-emerald-600' : 'text-gray-400'
                }`}>
                  <ArrowUpRight size={13} className="shrink-0" />
                  <span>{report.trends.visits}.0%</span>
                </div>
              </div>

              {/* Card 3: Unique Visitors */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>Unique Visitors</span>
                    <span title="Distinct individuals who visited the store">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    {report.uniqueVisitors.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className={`mt-2.5 flex items-center gap-1 text-[11px] font-bold ${
                  report.uniqueVisitors > 0 ? 'text-emerald-600' : 'text-gray-400'
                }`}>
                  <ArrowUpRight size={13} className="shrink-0" />
                  <span>{report.trends.unique}.0%</span>
                </div>
              </div>

              {/* Card 4: New Visitors */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>New Visitors</span>
                    <span title="First-time store visitors">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    {report.newVisitors.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className={`mt-2.5 flex items-center gap-1 text-[11px] font-bold ${
                  report.newVisitors > 0 ? 'text-emerald-600' : 'text-gray-400'
                }`}>
                  <ArrowUpRight size={13} className="shrink-0" />
                  <span>{report.trends.newVisitors}.0%</span>
                </div>
              </div>

              {/* Card 5: Returning Visitors */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>Returning Visitors</span>
                    <span title="Visitors who returned for another session">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    {report.returningVisitors.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className={`mt-2.5 flex items-center gap-1 text-[11px] font-bold ${
                  report.returningVisitors > 0 ? 'text-emerald-600' : 'text-gray-400'
                }`}>
                  <ArrowUpRight size={13} className="shrink-0" />
                  <span>{report.trends.returningVisitors}.0%</span>
                </div>
              </div>

              {/* Card 6: Return Percentage (Exact match to reference image) */}
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium mb-1.5">
                    <span>Return Percentage</span>
                    <span title="Product or visitor return percentage">
                      <Info size={12} className="text-gray-400 cursor-help" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-display font-black text-gray-900 tracking-tight">
                    0
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-gray-400">
                  <span>Avg. {report.avgSessionDuration}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ── SECONDARY ROW: DEVICES, BROWSERS & TOP PAGES ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* 1. Devices Breakdown Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                    <Smartphone size={18} />
                  </div>
                  <h3 className="font-display font-black text-base text-gray-900">
                    Device Breakdown
                  </h3>
                </div>
                <span className="text-xs font-sans text-gray-400 font-medium">Platform</span>
              </div>

              {/* Progress bars */}
              <div className="space-y-4 text-xs font-sans">
                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Smartphone size={14} className="text-amber-500" /> Mobile Phones
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.deviceSummary.mobile} ({Math.round((report.deviceSummary.mobile / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.deviceSummary.mobile / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Monitor size={14} className="text-blue-500" /> Desktop &amp; Laptops
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.deviceSummary.desktop} ({Math.round((report.deviceSummary.desktop / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.deviceSummary.desktop / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Tablet size={14} className="text-purple-500" /> Tablets &amp; iPads
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.deviceSummary.tablet} ({Math.round((report.deviceSummary.tablet / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.deviceSummary.tablet / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Optimized responsive design</span>
              <span className="text-emerald-600 font-bold">100% Mobile Ready</span>
            </div>
          </div>

          {/* 2. Browsers Breakdown Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                    <Globe size={18} />
                  </div>
                  <h3 className="font-display font-black text-base text-gray-900">
                    Browsers &amp; Channels
                  </h3>
                </div>
                <span className="text-xs font-sans text-gray-400 font-medium">Client</span>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Globe size={14} className="text-teal-500" /> Google Chrome (Android/PC)
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.browserSummary.chrome} ({Math.round((report.browserSummary.chrome / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.browserSummary.chrome / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Compass size={14} className="text-indigo-500" /> Apple Safari (iOS / Mac)
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.browserSummary.safari} ({Math.round((report.browserSummary.safari / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.browserSummary.safari / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      <Sliders size={14} className="text-gray-500" /> In-App &amp; Incognito
                    </span>
                    <span className="text-gray-900 font-display font-bold">
                      {report.browserSummary.other} ({Math.round((report.browserSummary.other / Math.max(report.totalVisits, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gray-400 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (report.browserSummary.other / Math.max(report.totalVisits, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Universal cookie-free tracking</span>
              <span className="text-teal-600 font-bold">Privacy Compliant</span>
            </div>
          </div>

          {/* 3. Top Pages Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-rose-50 text-[#E11D48]">
                    <Eye size={18} />
                  </div>
                  <h3 className="font-display font-black text-base text-gray-900">
                    Top Visited Pages
                  </h3>
                </div>
                <span className="text-xs font-sans text-gray-400 font-medium">Rank</span>
              </div>

              {report.topPages.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-xs">
                  <Eye size={24} className="mx-auto mb-2 text-gray-300 opacity-60" />
                  <p className="font-semibold text-gray-500">No page views recorded yet</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">Live store views will appear here</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 text-xs font-sans">
                  {report.topPages.map((pg, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <p className="font-bold text-gray-900 truncate">{pg.title}</p>
                        <p className="text-[10px] text-gray-400 font-mono truncate">{pg.path}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-display font-black text-gray-900 block">{pg.views}</span>
                        <span className="text-[10px] text-gray-400">{pg.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Lotus iMall Scraped Brand Page</span>
              <span className="text-[#E11D48] font-bold">#1 Top Traffic</span>
            </div>
          </div>

        </div>

        {/* ── LIVE REAL-TIME RECENT VISITOR EVENTS STREAM ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Activity size={18} />
              </div>
              <div>
                <h3 className="font-display font-black text-base text-gray-900">
                  Live Real-Time Activity Log
                </h3>
                <p className="text-xs text-gray-400 font-sans">
                  Recent customer sessions across all devices
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-display font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Connected Worldwide
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-gray-50/70 text-[10px] font-display uppercase font-bold text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Visitor Type</th>
                  <th className="px-4 py-3">Page Visited</th>
                  <th className="px-4 py-3">Device</th>
                  <th className="px-4 py-3">Browser</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.recentEvents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                      <Activity size={24} className="mx-auto mb-2 text-gray-300 opacity-60" />
                      <p className="font-semibold text-gray-600 text-xs">No customer visits recorded yet</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">Visits from mobile phones, tablets, and desktop will appear here live in real-time.</p>
                    </td>
                  </tr>
                ) : (
                  report.recentEvents.slice(0, 8).map((evt, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-4 py-3 font-mono text-gray-400 font-medium whitespace-nowrap">
                      {evt.time}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          evt.type.includes('New')
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}
                      >
                        {evt.type.includes('New') ? <UserPlus size={10} /> : <UserCheck size={10} />}
                        {evt.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 font-medium truncate max-w-xs">
                      {evt.page}
                    </td>
                    <td className="px-4 py-3 text-gray-600 capitalize">
                      <span className="inline-flex items-center gap-1">
                        {evt.device === 'mobile' ? <Smartphone size={12} className="text-amber-500" /> : <Monitor size={12} className="text-blue-500" />}
                        {evt.device}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 capitalize font-mono text-[11px]">
                      {evt.browser}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-150">
                        ✓ Recorded
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* ── CUSTOM DATE RANGE MODAL ── */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCustomModal(false);
          }}
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-gray-200 font-sans animate-slide-up">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-[#4F46E5]" />
                <h3 className="font-display font-black text-base text-gray-900">
                  Select Custom Date Range
                </h3>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCustomApply} className="space-y-4">
              <div>
                <label className="text-xs font-display font-bold text-gray-700 block mb-1">
                  Start Date:
                </label>
                <input
                  type="date"
                  required
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-sans text-gray-800 focus:outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div>
                <label className="text-xs font-display font-bold text-gray-700 block mb-1">
                  End Date:
                </label>
                <input
                  type="date"
                  required
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-sans text-gray-800 focus:outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="flex-1 py-2 rounded-xl border border-gray-300 text-gray-700 text-xs font-display font-bold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-display font-bold shadow-md transition-all hover:scale-[1.02]"
                >
                  Apply Filter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
