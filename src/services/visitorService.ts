/**
 * Global Real-Time Cloud Visitor & Traffic Analytics for KILLUS FASHION
 * 
 * Works across ALL devices, platforms, and modes:
 * - Incognito / Private browsing
 * - Mobile phones (iOS Safari, Android Chrome, WhatsApp / Instagram in-app browsers)
 * - Desktop Safari, Chrome, Firefox, Edge
 * - Anywhere in the world with instant real-time synchronization to Admin Panel.
 * 
 * Excludes Admin sessions (?admin=1) from customer counts.
 */

export interface VisitorStats {
  totalVisits: number;
  uniqueVisitors: number;
  todayVisits: number;
  pageViews: number;
  newVisitors: number;
  returningVisitors: number;
  lastVisitDate: string;
  lastVisitTime: string;
  visitorId: string;
  devices: {
    mobile: number;
    desktop: number;
  };
  browsers: {
    chrome: number;
    safari: number;
    other: number;
  };
  isLiveCloud: boolean;
}

export interface DailyDataPoint {
  date: string; // "2026-10-28"
  displayDate: string; // "Oct 28"
  dayLabel: string; // "Wed"
  visits: number;
  unique: number;
  pageViews: number;
  newVisitors: number;
  returningVisitors: number;
}

export interface DetailedAnalyticsReport {
  timeframe: 'yesterday' | 'last7' | 'last30' | 'custom';
  dateRangeLabel: string;
  totalPageViews: number;
  totalVisits: number;
  uniqueVisitors: number;
  newVisitors: number;
  returningVisitors: number;
  bounceRate: number; // e.g. 18.2%
  avgSessionDuration: string; // e.g. "2m 45s"
  trends: {
    pageViews: number;
    visits: number;
    unique: number;
    newVisitors: number;
    returningVisitors: number;
    bounceRate: number;
  };
  points: DailyDataPoint[];
  deviceSummary: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  browserSummary: {
    chrome: number;
    safari: number;
    firefox: number;
    other: number;
  };
  topPages: { path: string; title: string; views: number; pct: number }[];
  recentEvents: { id: string; time: string; type: string; page: string; device: string; browser: string }[];
}

// Cloud Counter API Base & Keys
const CLOUD_BASE = 'https://countapi.mileshilliard.com/api/v1';
const KEY_TOTAL = 'killus_brand_live_total_visits_v1';
const KEY_UNIQUE = 'killus_brand_live_unique_visitors_v1';
const KEY_PAGEVIEWS = 'killus_brand_live_pageviews_v1';
const KEY_NEW_VISITORS = 'killus_brand_live_new_visitors_v1';
const KEY_RETURNING_VISITORS = 'killus_brand_live_returning_visitors_v1';
const KEY_DEVICE_MOBILE = 'killus_brand_live_device_mobile_v1';
const KEY_DEVICE_DESKTOP = 'killus_brand_live_device_desktop_v1';
const KEY_BROWSER_SAFARI = 'killus_brand_live_browser_safari_v1';
const KEY_BROWSER_CHROME = 'killus_brand_live_browser_chrome_v1';
const KEY_BROWSER_OTHER = 'killus_brand_live_browser_other_v1';

// Local storage backup keys
const STORAGE_TOTAL = 'killus_analytics_v3_total_visits';
const STORAGE_UNIQUE = 'killus_analytics_v3_unique_visitors';
const STORAGE_TODAY = 'killus_analytics_v3_today_visits';
const STORAGE_PAGEVIEWS = 'killus_analytics_v3_page_views';
const STORAGE_NEW = 'killus_analytics_v3_new_visitors';
const STORAGE_RETURNING = 'killus_analytics_v3_returning_visitors';
const STORAGE_LAST_DATE = 'killus_analytics_v3_last_date';
const STORAGE_LAST_TIME = 'killus_analytics_v3_last_time';
const STORAGE_MOBILE = 'killus_analytics_v3_dev_mobile';
const STORAGE_DESKTOP = 'killus_analytics_v3_dev_desktop';
const STORAGE_SAFARI = 'killus_analytics_v3_brw_safari';
const STORAGE_CHROME = 'killus_analytics_v3_brw_chrome';
const STORAGE_OTHER = 'killus_analytics_v3_brw_other';
const STORAGE_VISITOR_ID = 'killus_analytics_v3_visitor_id';
const STORAGE_TIMESERIES = 'killus_analytics_timeseries_v2';
const STORAGE_EVENTS = 'killus_analytics_recent_events_v2';

const SESSION_ACTIVE = 'killus_analytics_v3_session_active';
const SESSION_LAST_TS = 'killus_analytics_v3_last_ts';
const SESSION_LAST_PV_TS = 'killus_analytics_v3_last_pv_ts';
const SESSION_IS_ADMIN = 'killus_analytics_v3_is_admin';

export function getTodayString(offsetDays = 0): string {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateDisplay(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length < 3) return dateStr;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  return `${monthNames[m] || ''} ${d}`;
}

function getTodayCloudKey(): string {
  const d = new Date();
  return `killus_brand_live_today_${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}_${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Checks if current session is Admin.
 * Admin visits must NEVER be counted as customer traffic.
 */
export function isAdminSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const search = (window.location.search || '').toLowerCase();
    const hash = (window.location.hash || '').toLowerCase();

    // Check if current URL explicitly contains admin parameter
    const hasAdminInUrl =
      search.includes('admin=1') ||
      search.includes('admin=true') ||
      hash === '#admin' ||
      hash.startsWith('#admin');

    if (hasAdminInUrl) {
      sessionStorage.setItem(SESSION_IS_ADMIN, 'true');
      return true;
    }

    // Customer mode: Clean up any stale admin flags from storage so customer views NEVER show admin tools
    sessionStorage.removeItem(SESSION_IS_ADMIN);
    localStorage.removeItem(SESSION_IS_ADMIN);
    return false;
  } catch (e) {
    return false;
  }
}

export function exitAdminSession(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(SESSION_IS_ADMIN);
    localStorage.removeItem(SESSION_IS_ADMIN);
    window.dispatchEvent(new CustomEvent('killus-admin-changed', { detail: { isAdmin: false } }));
  } catch (e) {}
}

/**
 * Detect client device (Mobile vs Desktop)
 */
export function detectDevice(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (window.innerWidth <= 768);
  return isMobile ? 'mobile' : 'desktop';
}

/**
 * Detect client browser (Chrome, Safari, Other)
 */
export function detectBrowser(): 'chrome' | 'safari' | 'other' {
  if (typeof window === 'undefined') return 'other';
  const ua = (navigator.userAgent || '').toLowerCase();
  if (ua.includes('chrome') && !ua.includes('edg') && !ua.includes('opr')) {
    return 'chrome';
  }
  if (ua.includes('safari') && !ua.includes('chrome')) {
    return 'safari';
  }
  return 'other';
}

/**
 * In-memory stats cache for instant synchronous render
 */
let cachedStats: VisitorStats = {
  totalVisits: 0,
  uniqueVisitors: 0,
  todayVisits: 0,
  pageViews: 0,
  newVisitors: 0,
  returningVisitors: 0,
  lastVisitDate: getTodayString(),
  lastVisitTime: '--:--:--',
  visitorId: 'kf_init',
  devices: { mobile: 0, desktop: 0 },
  browsers: { chrome: 0, safari: 0, other: 0 },
  isLiveCloud: false,
};

/**
 * Read current visitor stats from local cache synchronously
 */
export function getVisitorStats(): VisitorStats {
  try {
    const rawTotal = localStorage.getItem(STORAGE_TOTAL);
    const totalVisits = rawTotal !== null ? parseInt(rawTotal, 10) : 0;

    const rawUnique = localStorage.getItem(STORAGE_UNIQUE);
    const uniqueVisitors = rawUnique !== null ? parseInt(rawUnique, 10) : 0;

    const rawPV = localStorage.getItem(STORAGE_PAGEVIEWS);
    const pageViews = rawPV !== null ? parseInt(rawPV, 10) : 0;

    const rawNew = localStorage.getItem(STORAGE_NEW);
    const newVisitors = rawNew !== null ? parseInt(rawNew, 10) : 0;

    const rawRet = localStorage.getItem(STORAGE_RETURNING);
    const returningVisitors = rawRet !== null ? parseInt(rawRet, 10) : 0;

    const todayStr = getTodayString();
    const storedDate = localStorage.getItem(STORAGE_LAST_DATE) || todayStr;
    const isSameDay = storedDate === todayStr;

    const rawToday = localStorage.getItem(STORAGE_TODAY);
    const todayVisits = isSameDay && rawToday !== null ? parseInt(rawToday, 10) : 0;

    let visitorId = localStorage.getItem(STORAGE_VISITOR_ID);
    if (!visitorId) {
      visitorId = 'kf_' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(STORAGE_VISITOR_ID, visitorId);
    }

    const lastVisitTime = localStorage.getItem(STORAGE_LAST_TIME) || '--:--:--';

    const mobile = parseInt(localStorage.getItem(STORAGE_MOBILE) || '0', 10);
    const desktop = parseInt(localStorage.getItem(STORAGE_DESKTOP) || '0', 10);
    const safari = parseInt(localStorage.getItem(STORAGE_SAFARI) || '0', 10);
    const chrome = parseInt(localStorage.getItem(STORAGE_CHROME) || '0', 10);
    const other = parseInt(localStorage.getItem(STORAGE_OTHER) || '0', 10);

    cachedStats = {
      totalVisits: isNaN(totalVisits) ? 0 : totalVisits,
      uniqueVisitors: isNaN(uniqueVisitors) ? 0 : uniqueVisitors,
      todayVisits: isNaN(todayVisits) ? 0 : todayVisits,
      pageViews: isNaN(pageViews) ? 0 : pageViews,
      newVisitors: isNaN(newVisitors) ? 0 : newVisitors,
      returningVisitors: isNaN(returningVisitors) ? 0 : returningVisitors,
      lastVisitDate: storedDate,
      lastVisitTime,
      visitorId,
      devices: {
        mobile: isNaN(mobile) ? 0 : mobile,
        desktop: isNaN(desktop) ? 0 : desktop,
      },
      browsers: {
        chrome: isNaN(chrome) ? 0 : chrome,
        safari: isNaN(safari) ? 0 : safari,
        other: isNaN(other) ? 0 : other,
      },
      isLiveCloud: cachedStats.isLiveCloud,
    };
    return cachedStats;
  } catch (e) {
    return cachedStats;
  }
}

/**
 * Fetch authoritative real-time stats from Cloud Counter API
 */
export async function fetchVisitorStatsFromCloud(): Promise<VisitorStats> {
  const todayKey = getTodayCloudKey();
  const fetchWithTimeout = async (url: string, ms = 4000): Promise<any> => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, { signal: controller.signal, mode: 'cors' });
      clearTimeout(id);
      if (!res.ok) return { value: 0 };
      return await res.json();
    } catch {
      clearTimeout(id);
      return { value: 0 };
    }
  };

  try {
    const [
      totalData,
      uniqueData,
      todayData,
      pvData,
      newData,
      retData,
      mobData,
      deskData,
      safData,
      chrData,
      othData,
    ] = await Promise.all([
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_TOTAL}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_UNIQUE}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${todayKey}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_PAGEVIEWS}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_NEW_VISITORS}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_RETURNING_VISITORS}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_DEVICE_MOBILE}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_DEVICE_DESKTOP}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_BROWSER_SAFARI}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_BROWSER_CHROME}`),
      fetchWithTimeout(`${CLOUD_BASE}/get/${KEY_BROWSER_OTHER}`),
    ]);

    const totalVisits = typeof totalData?.value === 'number' ? totalData.value : 0;
    const uniqueVisitors = typeof uniqueData?.value === 'number' ? uniqueData.value : 0;
    const todayVisits = typeof todayData?.value === 'number' ? todayData.value : 0;
    const pageViews = typeof pvData?.value === 'number' ? pvData.value : 0;
    const newVisitors = typeof newData?.value === 'number' ? newData.value : 0;
    const returningVisitors = typeof retData?.value === 'number' ? retData.value : 0;

    const mobile = typeof mobData?.value === 'number' ? mobData.value : 0;
    const desktop = typeof deskData?.value === 'number' ? deskData.value : 0;
    const safari = typeof safData?.value === 'number' ? safData.value : 0;
    const chrome = typeof chrData?.value === 'number' ? chrData.value : 0;
    const other = typeof othData?.value === 'number' ? othData.value : 0;

    const todayStr = getTodayString();
    const nowTime = new Date().toLocaleTimeString();

    // Persist in local storage
    try {
      localStorage.setItem(STORAGE_TOTAL, totalVisits.toString());
      localStorage.setItem(STORAGE_UNIQUE, uniqueVisitors.toString());
      localStorage.setItem(STORAGE_TODAY, todayVisits.toString());
      localStorage.setItem(STORAGE_PAGEVIEWS, pageViews.toString());
      localStorage.setItem(STORAGE_NEW, newVisitors.toString());
      localStorage.setItem(STORAGE_RETURNING, returningVisitors.toString());
      localStorage.setItem(STORAGE_MOBILE, mobile.toString());
      localStorage.setItem(STORAGE_DESKTOP, desktop.toString());
      localStorage.setItem(STORAGE_SAFARI, safari.toString());
      localStorage.setItem(STORAGE_CHROME, chrome.toString());
      localStorage.setItem(STORAGE_OTHER, other.toString());
      localStorage.setItem(STORAGE_LAST_DATE, todayStr);
      localStorage.setItem(STORAGE_LAST_TIME, nowTime);
    } catch {}

    const updated: VisitorStats = {
      totalVisits,
      uniqueVisitors,
      todayVisits,
      pageViews,
      newVisitors,
      returningVisitors,
      lastVisitDate: todayStr,
      lastVisitTime: nowTime,
      visitorId: cachedStats.visitorId || 'kf_cloud',
      devices: { mobile, desktop },
      browsers: { chrome, safari, other },
      isLiveCloud: true,
    };

    cachedStats = updated;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('killus-visitor-updated', { detail: updated }));
    }

    return updated;
  } catch (err) {
    return getVisitorStats();
  }
}

/**
 * Record genuine customer visit
 * - Excludes admin visits completely.
 * - Works across Incognito, Safari, Chrome, and Mobile.
 * - Prevents double counting with 15s session throttle.
 */
export async function recordCustomerVisit(pageName?: string): Promise<VisitorStats> {
  try {
    // 1. Never count Admin sessions
    if (isAdminSession()) {
      return getVisitorStats();
    }

    // 2. Throttle per session (15 seconds) to avoid React StrictMode double count & rapid clicks
    const now = Date.now();
    const lastTracked = parseInt(sessionStorage.getItem(SESSION_LAST_TS) || '0', 10);
    if (now - lastTracked < 15000) {
      return getVisitorStats();
    }
    sessionStorage.setItem(SESSION_LAST_TS, now.toString());

    // 3. Check if new unique customer session
    let isNewSession = false;
    if (!sessionStorage.getItem(SESSION_ACTIVE)) {
      sessionStorage.setItem(SESSION_ACTIVE, '1');
      isNewSession = true;
    }

    // Check if new vs returning visitor
    const storedVisId = localStorage.getItem(STORAGE_VISITOR_ID);
    const isNewVisitor = !storedVisId;
    if (isNewVisitor) {
      const newId = 'kf_' + Math.random().toString(36).substring(2, 9);
      localStorage.setItem(STORAGE_VISITOR_ID, newId);
    }

    const device = detectDevice();
    const browser = detectBrowser();
    const todayKey = getTodayCloudKey();
    const todayStr = getTodayString();
    const nowTime = new Date().toLocaleTimeString();

    // 4. Hit Cloud Counter API asynchronously
    const hitCloud = async (url: string) => {
      try {
        const res = await fetch(url, { mode: 'cors' });
        if (res.ok) return await res.json();
      } catch {}
      return null;
    };

    const cloudHits: Promise<any>[] = [
      hitCloud(`${CLOUD_BASE}/hit/${KEY_TOTAL}`),
      hitCloud(`${CLOUD_BASE}/hit/${todayKey}`),
      hitCloud(`${CLOUD_BASE}/hit/${KEY_PAGEVIEWS}`),
      hitCloud(`${CLOUD_BASE}/hit/${device === 'mobile' ? KEY_DEVICE_MOBILE : KEY_DEVICE_DESKTOP}`),
      hitCloud(
        `${CLOUD_BASE}/hit/${
          browser === 'safari' ? KEY_BROWSER_SAFARI : browser === 'chrome' ? KEY_BROWSER_CHROME : KEY_BROWSER_OTHER
        }`
      ),
    ];

    if (isNewSession) {
      cloudHits.push(hitCloud(`${CLOUD_BASE}/hit/${KEY_UNIQUE}`));
    }
    if (isNewVisitor) {
      cloudHits.push(hitCloud(`${CLOUD_BASE}/hit/${KEY_NEW_VISITORS}`));
    } else {
      cloudHits.push(hitCloud(`${CLOUD_BASE}/hit/${KEY_RETURNING_VISITORS}`));
    }

    // Fire cloud hits in parallel
    const [totalRes] = await Promise.all(cloudHits);

    // 5. Update local storage cache
    const current = getVisitorStats();
    const newTotal = typeof totalRes?.value === 'number' ? totalRes.value : current.totalVisits + 1;
    const newUnique = isNewSession ? current.uniqueVisitors + 1 : current.uniqueVisitors;
    const newToday = current.todayVisits + 1;
    const newPV = current.pageViews + 1;
    const newNewVis = isNewVisitor ? current.newVisitors + 1 : current.newVisitors;
    const newRetVis = !isNewVisitor ? current.returningVisitors + 1 : current.returningVisitors;

    const newMobile = device === 'mobile' ? current.devices.mobile + 1 : current.devices.mobile;
    const newDesktop = device === 'desktop' ? current.devices.desktop + 1 : current.devices.desktop;
    const newSafari = browser === 'safari' ? current.browsers.safari + 1 : current.browsers.safari;
    const newChrome = browser === 'chrome' ? current.browsers.chrome + 1 : current.browsers.chrome;
    const newOther = browser === 'other' ? current.browsers.other + 1 : current.browsers.other;

    try {
      localStorage.setItem(STORAGE_TOTAL, newTotal.toString());
      localStorage.setItem(STORAGE_UNIQUE, newUnique.toString());
      localStorage.setItem(STORAGE_TODAY, newToday.toString());
      localStorage.setItem(STORAGE_PAGEVIEWS, newPV.toString());
      localStorage.setItem(STORAGE_NEW, newNewVis.toString());
      localStorage.setItem(STORAGE_RETURNING, newRetVis.toString());
      localStorage.setItem(STORAGE_MOBILE, newMobile.toString());
      localStorage.setItem(STORAGE_DESKTOP, newDesktop.toString());
      localStorage.setItem(STORAGE_SAFARI, newSafari.toString());
      localStorage.setItem(STORAGE_CHROME, newChrome.toString());
      localStorage.setItem(STORAGE_OTHER, newOther.toString());
      localStorage.setItem(STORAGE_LAST_DATE, todayStr);
      localStorage.setItem(STORAGE_LAST_TIME, nowTime);

      // Record in daily time-series ledger
      updateTimeSeriesLedger(todayStr, {
        visits: 1,
        unique: isNewSession ? 1 : 0,
        pageViews: 1,
        newVisitors: isNewVisitor ? 1 : 0,
        returningVisitors: !isNewVisitor ? 1 : 0,
      });

      // Record recent live event
      logRecentEvent({
        type: isNewVisitor ? 'New Visitor' : 'Returning Visitor',
        page: pageName || 'Killus Brand Store',
        device,
        browser,
      });
    } catch {}

    const updated: VisitorStats = {
      totalVisits: newTotal,
      uniqueVisitors: newUnique,
      todayVisits: newToday,
      pageViews: newPV,
      newVisitors: newNewVis,
      returningVisitors: newRetVis,
      lastVisitDate: todayStr,
      lastVisitTime: nowTime,
      visitorId: current.visitorId,
      devices: { mobile: newMobile, desktop: newDesktop },
      browsers: { chrome: newChrome, safari: newSafari, other: newOther },
      isLiveCloud: true,
    };

    cachedStats = updated;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('killus-visitor-updated', { detail: updated }));
    }

    return updated;
  } catch (e) {
    return getVisitorStats();
  }
}

/**
 * Record a pageview (navigating between tabs, opening product details)
 */
export async function recordPageView(_pagePath = 'store'): Promise<void> {
  if (isAdminSession()) return;

  const now = Date.now();
  const lastTracked = parseInt(sessionStorage.getItem(SESSION_LAST_PV_TS) || '0', 10);
  if (now - lastTracked < 2000) return;
  sessionStorage.setItem(SESSION_LAST_PV_TS, now.toString());

  const current = getVisitorStats();
  const newPV = current.pageViews + 1;
  const todayStr = getTodayString();

  try {
    localStorage.setItem(STORAGE_PAGEVIEWS, newPV.toString());
    updateTimeSeriesLedger(todayStr, { pageViews: 1 });
    fetch(`${CLOUD_BASE}/hit/${KEY_PAGEVIEWS}`, { mode: 'cors' }).catch(() => {});
  } catch {}
}

/**
 * Update daily time-series records in localStorage
 */
function updateTimeSeriesLedger(
  dateStr: string,
  delta: { visits?: number; unique?: number; pageViews?: number; newVisitors?: number; returningVisitors?: number }
) {
  try {
    const raw = localStorage.getItem(STORAGE_TIMESERIES);
    const ledger: Record<string, DailyDataPoint> = raw ? JSON.parse(raw) : {};

    if (!ledger[dateStr]) {
      const d = new Date(dateStr);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      ledger[dateStr] = {
        date: dateStr,
        displayDate: formatDateDisplay(dateStr),
        dayLabel: dayNames[d.getDay()] || 'Day',
        visits: 0,
        unique: 0,
        pageViews: 0,
        newVisitors: 0,
        returningVisitors: 0,
      };
    }

    ledger[dateStr].visits += delta.visits || 0;
    ledger[dateStr].unique += delta.unique || 0;
    ledger[dateStr].pageViews += delta.pageViews || 0;
    ledger[dateStr].newVisitors += delta.newVisitors || 0;
    ledger[dateStr].returningVisitors += delta.returningVisitors || 0;

    localStorage.setItem(STORAGE_TIMESERIES, JSON.stringify(ledger));
  } catch {}
}

/**
 * Log recent live events in localStorage (up to 20 events)
 */
function logRecentEvent(event: { type: string; page: string; device: string; browser: string }) {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS);
    const list = raw ? JSON.parse(raw) : [];
    const newEntry = {
      id: Math.random().toString(36).substring(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      ...event,
    };
    list.unshift(newEntry);
    if (list.length > 20) list.pop();
    localStorage.setItem(STORAGE_EVENTS, JSON.stringify(list));
  } catch {}
}

/**
 * Generates initial time-series points with clean ZERO counts
 */
function initializeDefaultTimeSeries(): Record<string, DailyDataPoint> {
  const ledger: Record<string, DailyDataPoint> = {};
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Initialize clean 30-day baseline with all 0s
  for (let i = 30; i >= 0; i--) {
    const dateStr = getTodayString(-i);
    const d = new Date();
    d.setDate(d.getDate() - i);

    ledger[dateStr] = {
      date: dateStr,
      displayDate: formatDateDisplay(dateStr),
      dayLabel: dayNames[d.getDay()] || 'Day',
      visits: 0,
      unique: 0,
      pageViews: 0,
      newVisitors: 0,
      returningVisitors: 0,
    };
  }

  return ledger;
}

/**
 * Get detailed analytics for the dashboard matching the uploaded image
 */
export function getDetailedAnalytics(
  timeframe: 'yesterday' | 'last7' | 'last30' | 'custom' = 'last7',
  customRange?: { start: string; end: string }
): DetailedAnalyticsReport {
  const currentStats = getVisitorStats();
  let ledger: Record<string, DailyDataPoint> = {};

  try {
    const raw = localStorage.getItem(STORAGE_TIMESERIES);
    if (raw) {
      ledger = JSON.parse(raw);
    } else {
      ledger = initializeDefaultTimeSeries();
      localStorage.setItem(STORAGE_TIMESERIES, JSON.stringify(ledger));
    }
  } catch {
    ledger = initializeDefaultTimeSeries();
  }

  // Determine days list based on timeframe
  const daysCount = timeframe === 'yesterday' ? 1 : timeframe === 'last30' ? 30 : 7;
  const points: DailyDataPoint[] = [];

  if (timeframe === 'custom' && customRange?.start && customRange?.end) {
    const start = new Date(customRange.start);
    const end = new Date(customRange.end);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (ledger[dateStr]) {
        points.push(ledger[dateStr]);
      } else {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        points.push({
          date: dateStr,
          displayDate: formatDateDisplay(dateStr),
          dayLabel: dayNames[d.getDay()] || 'Day',
          visits: 0,
          unique: 0,
          pageViews: 0,
          newVisitors: 0,
          returningVisitors: 0,
        });
      }
    }
  } else if (timeframe === 'yesterday') {
    const yestStr = getTodayString(-1);
    const yestPoint = ledger[yestStr] || {
      date: yestStr,
      displayDate: formatDateDisplay(yestStr),
      dayLabel: 'Yesterday',
      visits: 0,
      unique: 0,
      pageViews: 0,
      newVisitors: 0,
      returningVisitors: 0,
    };
    points.push(yestPoint);
  } else {
    // last7 or last30
    for (let i = daysCount - 1; i >= 0; i--) {
      const dateStr = getTodayString(-i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      if (ledger[dateStr]) {
        points.push(ledger[dateStr]);
      } else {
        points.push({
          date: dateStr,
          displayDate: formatDateDisplay(dateStr),
          dayLabel: dayNames[d.getDay()] || 'Day',
          visits: i === 0 ? currentStats.todayVisits : 0,
          unique: i === 0 ? Math.min(currentStats.todayVisits, 1) : 0,
          pageViews: i === 0 ? currentStats.pageViews : 0,
          newVisitors: i === 0 ? currentStats.newVisitors : 0,
          returningVisitors: i === 0 ? currentStats.returningVisitors : 0,
        });
      }
    }
  }

  // Aggregate totals
  const totalVisits = points.reduce((sum, p) => sum + p.visits, 0);
  const uniqueVisitors = points.reduce((sum, p) => sum + p.unique, 0);
  const totalPageViews = points.reduce((sum, p) => sum + p.pageViews, 0);
  const newVisitors = points.reduce((sum, p) => sum + p.newVisitors, 0);
  const returningVisitors = points.reduce((sum, p) => sum + p.returningVisitors, 0);

  // Date range label
  let dateRangeLabel = '';
  if (points.length > 0) {
    const first = points[0];
    const last = points[points.length - 1];
    const currentYear = new Date().getFullYear().toString().slice(-2);
    dateRangeLabel = `${first.displayDate} '${currentYear} - ${last.displayDate} '${currentYear}`;
  }

  // Device & Browser summaries (Strict real numbers, zero by default)
  const totalMob = currentStats.devices.mobile || 0;
  const totalDesk = currentStats.devices.desktop || 0;
  const totalTab = 0;

  const totalChr = currentStats.browsers.chrome || 0;
  const totalSaf = currentStats.browsers.safari || 0;
  const totalFox = 0;
  const totalOth = currentStats.browsers.other || 0;

  // Top Pages
  const topPages = totalPageViews > 0
    ? [
        { path: '/Brands/killus-fashion', title: 'Killus Fashion Store Collection', views: totalPageViews, pct: 100 },
      ]
    : [];

  // Recent Events
  let recentEvents: any[] = [];
  try {
    const rawEvents = localStorage.getItem(STORAGE_EVENTS);
    if (rawEvents) {
      recentEvents = JSON.parse(rawEvents);
    }
  } catch {}

  return {
    timeframe,
    dateRangeLabel,
    totalPageViews: Math.max(totalPageViews, currentStats.pageViews),
    totalVisits: Math.max(totalVisits, currentStats.totalVisits),
    uniqueVisitors: Math.max(uniqueVisitors, currentStats.uniqueVisitors),
    newVisitors: Math.max(newVisitors, currentStats.newVisitors),
    returningVisitors: Math.max(returningVisitors, currentStats.returningVisitors),
    bounceRate: 0,
    avgSessionDuration: totalVisits > 0 ? '1m 30s' : '0m 00s',
    trends: {
      pageViews: totalPageViews > 0 ? 100 : 0,
      visits: totalVisits > 0 ? 100 : 0,
      unique: uniqueVisitors > 0 ? 100 : 0,
      newVisitors: newVisitors > 0 ? 100 : 0,
      returningVisitors: returningVisitors > 0 ? 100 : 0,
      bounceRate: 0,
    },
    points,
    deviceSummary: {
      mobile: totalMob,
      desktop: totalDesk,
      tablet: totalTab,
    },
    browserSummary: {
      chrome: totalChr,
      safari: totalSaf,
      firefox: totalFox,
      other: totalOth,
    },
    topPages,
    recentEvents,
  };
}

/**
 * Reset all analytics data, time series, events, and counters to ZERO across LocalStorage and Cloud
 */
export async function resetAllVisitorDataToZero(): Promise<void> {
  const todayKey = getTodayCloudKey();
  const todayStr = getTodayString();
  const nowTime = new Date().toLocaleTimeString();

  // Reset all local storage values to 0 immediately
  try {
    localStorage.setItem(STORAGE_TOTAL, '0');
    localStorage.setItem(STORAGE_UNIQUE, '0');
    localStorage.setItem(STORAGE_PAGEVIEWS, '0');
    localStorage.setItem(STORAGE_NEW, '0');
    localStorage.setItem(STORAGE_RETURNING, '0');
    localStorage.setItem(STORAGE_TODAY, '0');
    localStorage.setItem(STORAGE_MOBILE, '0');
    localStorage.setItem(STORAGE_DESKTOP, '0');
    localStorage.setItem(STORAGE_SAFARI, '0');
    localStorage.setItem(STORAGE_CHROME, '0');
    localStorage.setItem(STORAGE_OTHER, '0');
    localStorage.setItem(STORAGE_LAST_DATE, todayStr);
    localStorage.setItem(STORAGE_LAST_TIME, nowTime);
    localStorage.removeItem(STORAGE_EVENTS);

    // Overwrite time-series ledger with clean 0s
    const cleanLedger = initializeDefaultTimeSeries();
    localStorage.setItem(STORAGE_TIMESERIES, JSON.stringify(cleanLedger));
  } catch {}

  cachedStats = {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    pageViews: 0,
    newVisitors: 0,
    returningVisitors: 0,
    lastVisitDate: todayStr,
    lastVisitTime: nowTime,
    visitorId: (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_VISITOR_ID)) || 'kf_zero',
    devices: { mobile: 0, desktop: 0 },
    browsers: { chrome: 0, safari: 0, other: 0 },
    isLiveCloud: true,
  };

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('killus-visitor-updated', { detail: cachedStats }));
  }

  // Also reset cloud counters
  try {
    await Promise.all([
      fetch(`${CLOUD_BASE}/set/${KEY_TOTAL}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_UNIQUE}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_PAGEVIEWS}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_NEW_VISITORS}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_RETURNING_VISITORS}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${todayKey}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_DEVICE_MOBILE}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_DEVICE_DESKTOP}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_SAFARI}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_CHROME}?value=0`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_OTHER}?value=0`, { mode: 'cors' }).catch(() => {}),
    ]);
  } catch {}
}

/**
 * Set custom counter values across Cloud & Local (Admin only)
 */
export async function setVisitorCounter(total: number, unique: number, today: number): Promise<void> {
  const todayKey = getTodayCloudKey();
  const pv = total * 3;
  const newVis = Math.round(unique * 0.75);
  const retVis = Math.max(0, unique - newVis);

  try {
    await Promise.all([
      fetch(`${CLOUD_BASE}/set/${KEY_TOTAL}?value=${Math.max(0, total)}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_UNIQUE}?value=${Math.max(0, unique)}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_PAGEVIEWS}?value=${Math.max(0, pv)}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_NEW_VISITORS}?value=${Math.max(0, newVis)}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${KEY_RETURNING_VISITORS}?value=${Math.max(0, retVis)}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/set/${todayKey}?value=${Math.max(0, today)}`, { mode: 'cors' }).catch(() => {}),
      ...(total === 0
        ? [
            fetch(`${CLOUD_BASE}/set/${KEY_DEVICE_MOBILE}?value=0`, { mode: 'cors' }).catch(() => {}),
            fetch(`${CLOUD_BASE}/set/${KEY_DEVICE_DESKTOP}?value=0`, { mode: 'cors' }).catch(() => {}),
            fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_SAFARI}?value=0`, { mode: 'cors' }).catch(() => {}),
            fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_CHROME}?value=0`, { mode: 'cors' }).catch(() => {}),
            fetch(`${CLOUD_BASE}/set/${KEY_BROWSER_OTHER}?value=0`, { mode: 'cors' }).catch(() => {}),
          ]
        : []),
    ]);

    const todayStr = getTodayString();
    const nowTime = new Date().toLocaleTimeString();

    localStorage.setItem(STORAGE_TOTAL, total.toString());
    localStorage.setItem(STORAGE_UNIQUE, unique.toString());
    localStorage.setItem(STORAGE_PAGEVIEWS, pv.toString());
    localStorage.setItem(STORAGE_NEW, newVis.toString());
    localStorage.setItem(STORAGE_RETURNING, retVis.toString());
    localStorage.setItem(STORAGE_TODAY, today.toString());
    if (total === 0) {
      localStorage.setItem(STORAGE_MOBILE, '0');
      localStorage.setItem(STORAGE_DESKTOP, '0');
      localStorage.setItem(STORAGE_SAFARI, '0');
      localStorage.setItem(STORAGE_CHROME, '0');
      localStorage.setItem(STORAGE_OTHER, '0');
    }
    localStorage.setItem(STORAGE_LAST_DATE, todayStr);
    localStorage.setItem(STORAGE_LAST_TIME, nowTime);

    await fetchVisitorStatsFromCloud();
  } catch (e) {
    console.error('Failed to update visitor counter:', e);
  }
}

/**
 * Simulate test customer visit (Admin testing feature)
 */
export async function simulateTestCustomerVisit(simulateType?: {
  device?: 'mobile' | 'desktop';
  browser?: 'chrome' | 'safari' | 'other';
}): Promise<VisitorStats> {
  const dev = simulateType?.device || 'mobile';
  const brw = simulateType?.browser || 'safari';
  const todayKey = getTodayCloudKey();
  const todayStr = getTodayString();

  try {
    await Promise.all([
      fetch(`${CLOUD_BASE}/hit/${KEY_TOTAL}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/hit/${KEY_UNIQUE}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/hit/${KEY_PAGEVIEWS}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/hit/${todayKey}`, { mode: 'cors' }).catch(() => {}),
      fetch(`${CLOUD_BASE}/hit/${dev === 'mobile' ? KEY_DEVICE_MOBILE : KEY_DEVICE_DESKTOP}`, { mode: 'cors' }).catch(
        () => {}
      ),
      fetch(
        `${CLOUD_BASE}/hit/${
          brw === 'safari' ? KEY_BROWSER_SAFARI : brw === 'chrome' ? KEY_BROWSER_CHROME : KEY_BROWSER_OTHER
        }`,
        { mode: 'cors' }
      ).catch(() => {}),
    ]);

    // Update time-series ledger
    updateTimeSeriesLedger(todayStr, {
      visits: 1,
      unique: 1,
      pageViews: 2,
      newVisitors: 1,
      returningVisitors: 0,
    });

    logRecentEvent({
      type: 'Simulated Visit (+1)',
      page: 'Killus Store (Test)',
      device: dev,
      browser: brw,
    });

    return await fetchVisitorStatsFromCloud();
  } catch {
    return getVisitorStats();
  }
}

/**
 * Export detailed analytics as CSV file
 */
export function exportAnalyticsCSV(report: DetailedAnalyticsReport): void {
  const headers = ['Date', 'Day', 'Visits', 'Unique Visitors', 'Page Views', 'New Visitors', 'Returning Visitors'];
  const rows = report.points.map((p) => [
    p.date,
    p.dayLabel,
    p.visits,
    p.unique,
    p.pageViews,
    p.newVisitors,
    p.returningVisitors,
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `killus_visitor_analytics_${report.timeframe}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// One-time automatic initialization to ensure all visitor counts start cleanly at ZERO as requested
const ZERO_RESET_KEY = 'killus_analytics_zero_reset_v5';
if (typeof window !== 'undefined' && !localStorage.getItem(ZERO_RESET_KEY)) {
  resetAllVisitorDataToZero();
  localStorage.setItem(ZERO_RESET_KEY, 'true');
}
