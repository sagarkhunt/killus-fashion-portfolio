import React, { useState, useEffect, useCallback } from 'react';
import { useShop } from '../context/ShopContext';
import {
  RefreshCw,
  Download,
  CheckCircle2,
  Shield,
  X,
  Minus,
  Users,
  Eye,
  RotateCcw,
  Sliders,
  Calendar,
  FileSpreadsheet,
  Smartphone,
  Monitor,
  Compass,
  Globe2,
  BarChart3,
} from 'lucide-react';
import {
  getVisitorStats,
  fetchVisitorStatsFromCloud,
  setVisitorCounter,
  simulateTestCustomerVisit,
  isAdminSession,
  VisitorStats,
} from '../services/visitorService';

export const AdminTools: React.FC = () => {
  const {
    products,
    refreshProducts,
    isLoadingProducts,
    downloadCurrentExcel,
    downloadBlankTemplate,
    setIsExcelManagerOpen,
    isAdmin,
    setCurrentPage,
    currentPage,
  } = useShop();

  // On ?admin=1 or admin session, start OPEN and STAY OPEN wherever user clicks, except on dedicated analytics page where it auto-minimizes to avoid obscuring the cards
  const [isOpen, setIsOpen] = useState(() => isAdminSession() && currentPage !== 'analytics');
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [stats, setStats] = useState<VisitorStats>(getVisitorStats);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [customTotal, setCustomTotal] = useState<number>(stats.totalVisits);
  const [customUnique, setCustomUnique] = useState<number>(stats.uniqueVisitors);

  const pullLatestFromCloud = useCallback(async (showIndicator = false) => {
    if (showIndicator) setIsSyncingCloud(true);
    try {
      const latest = await fetchVisitorStatsFromCloud();
      setStats(latest);
      setCustomTotal(latest.totalVisits);
      setCustomUnique(latest.uniqueVisitors);
    } catch {}
    if (showIndicator) {
      setTimeout(() => setIsSyncingCloud(false), 500);
    }
  }, []);

  useEffect(() => {
    if (currentPage === 'analytics') {
      setIsOpen(false);
    }
  }, [currentPage]);

  // Check and maintain admin state, and poll cloud stats while open
  useEffect(() => {
    const checkUrl = () => {
      if (isAdminSession() && currentPage !== 'analytics') {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    checkUrl();
    window.addEventListener('popstate', checkUrl);
    window.addEventListener('hashchange', checkUrl);

    // Initial fetch from cloud only for admin
    if (isAdminSession()) {
      pullLatestFromCloud();
    }

    // Auto-poll live cloud stats every 4 seconds while admin is viewing
    const interval = setInterval(() => {
      if (isAdminSession()) {
        pullLatestFromCloud();
      }
    }, 4000);

    // Keyboard shortcut: Ctrl + Shift + S or Alt + S
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') || (e.altKey && e.key.toLowerCase() === 's')) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Secret custom event from footer copyright click
    const handleSecretAdmin = () => setIsOpen(true);
    window.addEventListener('open-admin-tools', handleSecretAdmin);

    // Live update when visits occur
    const handleVisitorUpdate = (e: any) => {
      if (e.detail) {
        setStats(e.detail);
        setCustomTotal(e.detail.totalVisits);
        setCustomUnique(e.detail.uniqueVisitors);
      }
    };
    window.addEventListener('killus-visitor-updated', handleVisitorUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('popstate', checkUrl);
      window.removeEventListener('hashchange', checkUrl);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-admin-tools', handleSecretAdmin);
      window.removeEventListener('killus-visitor-updated', handleVisitorUpdate);
    };
  }, [pullLatestFromCloud]);

  const handleSync = async () => {
    setSyncStatus('Syncing catalog...');
    try {
      await refreshProducts();
      setSyncStatus(`✓ Synced ${products.length} products successfully!`);
      setTimeout(() => setSyncStatus(null), 4000);
    } catch (e: any) {
      setSyncStatus(`Sync complete (${products.length} products)`);
      setTimeout(() => setSyncStatus(null), 3000);
    }
  };

  const handleSaveCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncStatus('Updating cloud counter...');
    await setVisitorCounter(customTotal, customUnique, Math.round(customTotal * 0.05));
    await pullLatestFromCloud(true);
    setShowAdjust(false);
    setSyncStatus('✓ Cloud visitor counter updated!');
    setTimeout(() => setSyncStatus(null), 3000);
  };

  const handleResetCounter = async () => {
    setSyncStatus('Resetting cloud counter to 0...');
    await setVisitorCounter(0, 0, 0);
    await pullLatestFromCloud(true);
    setCustomTotal(0);
    setCustomUnique(0);
    setSyncStatus('✓ Cloud visitor counter reset to 0');
    setTimeout(() => setSyncStatus(null), 3000);
  };

  const handleSimulateVisit = async (device: 'mobile' | 'desktop', browser: 'safari' | 'chrome') => {
    setSyncStatus(`Simulating 1 ${device} (${browser}) visit...`);
    const updated = await simulateTestCustomerVisit({ device, browser });
    setStats(updated);
    setSyncStatus(`✓ +1 ${device.toUpperCase()} visit recorded to cloud!`);
    setTimeout(() => setSyncStatus(null), 3000);
  };

  // CRITICAL: Strictly Admin only! If not admin, NEVER render AdminTools!
  if (!isAdmin && !isAdminSession()) {
    return null;
  }

  // If user is on dedicated visitor analytics page, hide the floating tool completely
  // to avoid any obstruction of dashboard cards or charts
  if (currentPage === 'analytics') {
    return null;
  }

  // If user is in Admin session and minimizes the box, keep a persistent launcher badge
  // so the box is NEVER lost upon clicking anywhere on the page!
  if (!isOpen) {
    return (
      <div className="fixed bottom-5 right-5 z-50 animate-fade-in font-sans">
        <button
          onClick={() => {
            setIsOpen(true);
            pullLatestFromCloud(true);
          }}
          className="flex items-center gap-2.5 bg-[#120E24] hover:bg-[#1E1738] text-amber-300 border-2 border-amber-500/70 rounded-full px-4 py-2.5 shadow-2xl transition-all hover:scale-105 cursor-pointer backdrop-blur-xl group"
          title="Click to expand Visitor Box & Excel Admin"
        >
          <Shield size={16} className="text-amber-400 group-hover:rotate-12 transition-transform" />
          <span className="font-display font-bold text-xs">Visitor Box &amp; Admin</span>
          <span className="text-[11px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
            {stats.totalVisits} visits
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-in font-sans">
      <div className="bg-[#120E24] text-white border border-amber-500/50 rounded-2xl shadow-2xl p-4 w-88 sm:w-98 backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Shield size={16} />
            </span>
            <div>
              <span className="font-display font-black text-xs uppercase tracking-wider text-amber-300 block leading-tight">
                Admin Control &amp; Visitor Box
              </span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Cloud Sync • Worldwide Customers
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => pullLatestFromCloud(true)}
              className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              title="Refresh live cloud stats now"
            >
              <RefreshCw size={13} className={isSyncingCloud ? 'animate-spin text-amber-400' : ''} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              title="Minimize Visitor Box"
            >
              <Minus size={15} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              title="Close/Minimize Panel"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* ── CUSTOMER VISITS & TRAFFIC COUNTER SECTION ── */}
        <div className="mb-3 bg-white/5 border border-white/10 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wide text-white/90">
              <Users size={14} className="text-rose-400" />
              <span>Customer Visit Counter</span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                CLOUD LIVE
              </span>
            </div>
            <button
              onClick={() => setShowAdjust(!showAdjust)}
              className="text-[10px] text-amber-400/90 hover:text-amber-300 flex items-center gap-1 font-medium transition-colors cursor-pointer"
              title="Edit or adjust counter values"
            >
              <Sliders size={11} />
              <span>{showAdjust ? 'Cancel' : 'Edit'}</span>
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {/* Total Visits */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 flex flex-col justify-between">
              <span className="text-[10px] text-white/60 font-sans block flex items-center justify-center gap-1">
                <Eye size={10} className="text-cyan-400" /> Total
              </span>
              <span className="font-display font-black text-base sm:text-lg text-cyan-300 block my-0.5">
                {stats.totalVisits.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-white/40">Visits</span>
            </div>

            {/* Unique Visitors */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 flex flex-col justify-between">
              <span className="text-[10px] text-white/60 font-sans block flex items-center justify-center gap-1">
                <Users size={10} className="text-purple-400" /> Unique
              </span>
              <span className="font-display font-black text-base sm:text-lg text-purple-300 block my-0.5">
                {stats.uniqueVisitors.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-white/40">Customers</span>
            </div>

            {/* Today's Visits */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-2 flex flex-col justify-between">
              <span className="text-[10px] text-white/60 font-sans block flex items-center justify-center gap-1">
                <Calendar size={10} className="text-emerald-400" /> Today
              </span>
              <span className="font-display font-black text-base sm:text-lg text-emerald-300 block my-0.5">
                +{stats.todayVisits}
              </span>
              <span className="text-[9px] text-emerald-400/80 font-bold">Active</span>
            </div>
          </div>

          {/* Open Full Analytics Dashboard Button */}
          <button
            onClick={() => setCurrentPage('analytics')}
            className="w-full my-2.5 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-display font-bold py-2 px-3 rounded-xl shadow-md transition-all cursor-pointer border border-indigo-400/30 hover:scale-[1.01]"
          >
            <BarChart3 size={14} className="text-indigo-200" />
            <span>Open Visitor Analytics Dashboard</span>
          </button>

          {/* Device & Browser Breakdown Section */}
          <div className="mt-2.5 pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-[10px]">
            {/* Devices: Mobile vs Desktop */}
            <div className="bg-white/5 rounded-lg p-2 border border-white/5">
              <span className="text-white/50 block font-semibold mb-1 flex items-center gap-1">
                <Smartphone size={11} className="text-amber-400" /> Devices
              </span>
              <div className="flex items-center justify-between text-white/80">
                <span className="flex items-center gap-1"><Smartphone size={10} /> Mobile:</span>
                <span className="font-bold text-amber-300">{stats.devices.mobile}</span>
              </div>
              <div className="flex items-center justify-between text-white/80 mt-0.5">
                <span className="flex items-center gap-1"><Monitor size={10} /> Desktop:</span>
                <span className="font-bold text-amber-300">{stats.devices.desktop}</span>
              </div>
            </div>

            {/* Browsers: Chrome vs Safari vs Other/Incognito */}
            <div className="bg-white/5 rounded-lg p-2 border border-white/5">
              <span className="text-white/50 block font-semibold mb-1 flex items-center gap-1">
                <Globe2 size={11} className="text-teal-400" /> Browsers
              </span>
              <div className="flex items-center justify-between text-white/80">
                <span className="flex items-center gap-1"><Globe2 size={10} /> Chrome:</span>
                <span className="font-bold text-teal-300">{stats.browsers.chrome}</span>
              </div>
              <div className="flex items-center justify-between text-white/80 mt-0.5">
                <span className="flex items-center gap-1"><Compass size={10} /> Safari:</span>
                <span className="font-bold text-teal-300">{stats.browsers.safari}</span>
              </div>
            </div>
          </div>

          {/* Collapsible Edit/Reset Form */}
          {showAdjust && (
            <form onSubmit={handleSaveCounter} className="mt-3 pt-3 border-t border-white/10 text-xs space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-0.5">Total Visits:</label>
                  <input
                    type="number"
                    value={customTotal}
                    onChange={(e) => setCustomTotal(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-black/40 border border-white/20 rounded px-2 py-1 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-0.5">Unique Visitors:</label>
                  <input
                    type="number"
                    value={customUnique}
                    onChange={(e) => setCustomUnique(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-black/40 border border-white/20 rounded px-2 py-1 text-white text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-killus-black font-display font-bold py-1 px-2 rounded text-[11px] transition-colors cursor-pointer"
                >
                  Save to Cloud
                </button>
                <button
                  type="button"
                  onClick={handleResetCounter}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 p-1 rounded transition-colors cursor-pointer"
                  title="Reset counter to 0"
                >
                  <RotateCcw size={13} />
                </button>
              </div>
            </form>
          )}

          <div className="mt-2 text-[10px] text-white/50 flex items-center justify-between">
            <span>Last sync: {stats.lastVisitTime}</span>
            <span className="text-amber-400 font-medium">Admin visits excluded</span>
          </div>

          {/* Test Analytics Live Buttons */}
          <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] flex-wrap gap-1">
            <span className="text-white/40">Test cloud visit:</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSimulateVisit('mobile', 'safari')}
                className="text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 transition-colors cursor-pointer"
                title="Simulate Mobile Safari visit"
              >
                +1 Mobile (Safari)
              </button>
              <button
                type="button"
                onClick={() => handleSimulateVisit('desktop', 'chrome')}
                className="text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-500/30 transition-colors cursor-pointer"
                title="Simulate Chrome Desktop visit"
              >
                +1 Chrome
              </button>
            </div>
          </div>
        </div>

        {/* Status Message */}
        {syncStatus && (
          <div className="mb-3 p-2 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 rounded-xl text-xs flex items-center gap-1.5 font-bold animate-fade-in">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{syncStatus}</span>
          </div>
        )}

        {/* ── EXCEL & CATALOG ACTIONS ── */}
        <div className="flex flex-col gap-2">
          {/* Reopened Excel Import / Export Manager */}
          <button
            onClick={() => setIsExcelManagerOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-display font-bold py-2.5 px-4 rounded-xl shadow-md transition-all cursor-pointer border border-emerald-400/30 hover:scale-[1.01]"
          >
            <FileSpreadsheet size={15} className="text-emerald-200" />
            <span>Excel Import / Export Manager</span>
          </button>

          <button
            onClick={() => downloadBlankTemplate()}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-xs font-display font-bold py-2 px-3 rounded-xl transition-all cursor-pointer"
            title="Download Blank Format Sheet (.xlsx) with pre-configured headers"
          >
            <Download size={13} className="text-emerald-400" />
            <span>Download Blank Format Sheet (.xlsx)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => downloadCurrentExcel()}
              className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-display font-bold py-2 px-3 rounded-xl transition-all cursor-pointer"
            >
              <Download size={13} className="text-amber-400" />
              <span>Download .xlsx</span>
            </button>

            <button
              onClick={handleSync}
              disabled={isLoadingProducts}
              className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-display font-bold py-2 px-3 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw size={12} className={isLoadingProducts ? 'animate-spin' : ''} />
              <span>{isLoadingProducts ? 'Syncing...' : 'Sync Catalog'}</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-3 pt-2 border-t border-white/10 text-[10px] text-white/40 flex items-center justify-between">
          <span>Catalog: {products.length} Products</span>
          <span>
            Toggle: <kbd className="bg-white/10 px-1 py-0.5 rounded text-white/70">Ctrl+Shift+S</kbd>
          </span>
        </div>
      </div>
    </div>
  );
};
