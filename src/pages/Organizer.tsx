import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle,
  Database,
  Lock,
  RefreshCw,
  ExternalLink,
  FileSpreadsheet,
  AlertTriangle,
  Check,
  ShieldAlert,
  Download,
  Search,
  MessageCircle,
  Building2,
  Users,
  Sparkles,
  Award,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import {
  googleSignIn,
  logout,
  initAuth,
  findSpreadsheet,
  createSpreadsheet,
  appendApplication,
  getAccessToken,
  fetchApplicationsFromFirestore,
  markApplicationAsSyncedInFirestore,
  fetchBrandInquiriesFromFirestore,
  updateBrandInquiryStatus,
  fetchVerticalWaitlistsFromFirestore,
  updateVerticalWaitlistStatus,
  fetchSponsorshipRequestsFromFirestore,
  updateSponsorshipRequestStatus,
  exportRecordsToCSV,
  StudentApplicationRecord,
  BrandInquiryRecord,
  VerticalWaitlistRecord,
  SponsorshipRequestRecord,
} from '../lib/googleSheets';
import { User } from 'firebase/auth';

// Explicit verified admin allowlist (matches server-side firestore.rules).
// IMPORTANT: Never use wildcard "@genzverse.com" because genzverse.com belongs to an unrelated external entity.
const WHITELISTED_EMAILS = [
  'genz.c.booster@gmail.com',
  'info@genzverse.space',
  'info@genzverse.in',
  'angeldagliya79@gmail.com',
  'chaityagala99@gmail.com',
];

type OrganizerTab = 'applications' | 'brands' | 'verticals' | 'sponsorships';

const normalizeWhatsApp = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

export const Organizer = () => {
  useSEO({
    title: 'Organizer Portal | Genzverse Internal Backend',
    description: 'Internal admin console for Genzverse organizers.',
    canonicalPath: '/organizer',
    noIndex: true,
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isEmailAuthorized, setIsEmailAuthorized] = useState<boolean | null>(null);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(
    localStorage.getItem('genzverse_spreadsheet_id') || ''
  );

  const [activeTab, setActiveTab] = useState<OrganizerTab>('applications');
  const [applications, setApplications] = useState<StudentApplicationRecord[]>([]);
  const [brandInquiries, setBrandInquiries] = useState<BrandInquiryRecord[]>([]);
  const [verticalEntries, setVerticalEntries] = useState<VerticalWaitlistRecord[]>([]);
  const [sponsorships, setSponsorships] = useState<SponsorshipRequestRecord[]>([]);

  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>('');

  const checkEmailAuthorized = (email: string | null): boolean => {
    if (!email) return false;
    return WHITELISTED_EMAILS.includes(email.toLowerCase());
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        const authorized = checkEmailAuthorized(user.email);
        setAdminUser(user);
        setAccessToken(token || null);
        setIsEmailAuthorized(authorized);
        setIsAuthenticated(true);
        if (authorized) {
          loadAllCollections();
        }
      },
      () => {
        setIsAuthenticated(false);
        setIsEmailAuthorized(null);
        setAdminUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const loadAllCollections = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [apps, brands, verts, spons] = await Promise.all([
        fetchApplicationsFromFirestore().catch(() => []),
        fetchBrandInquiriesFromFirestore().catch(() => []),
        fetchVerticalWaitlistsFromFirestore().catch(() => []),
        fetchSponsorshipRequestsFromFirestore().catch(() => []),
      ]);
      setApplications(apps);
      setBrandInquiries(brands);
      setVerticalEntries(verts);
      setSponsorships(spons);
    } catch (err) {
      setErrorMsg('Failed to fetch records from Firestore. Verify your organizer email is whitelisted in firestore.rules.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const result = await googleSignIn();
      if (result) {
        const authorized = checkEmailAuthorized(result.user.email);
        setAdminUser(result.user);
        setAccessToken(result.accessToken || null);
        setIsEmailAuthorized(authorized);
        setIsAuthenticated(true);

        if (authorized) {
          if (result.accessToken && !spreadsheetId) {
            try {
              const foundId = await findSpreadsheet(result.accessToken);
              const activeId = foundId || (await createSpreadsheet(result.accessToken));
              setSpreadsheetId(activeId);
              localStorage.setItem('genzverse_spreadsheet_id', activeId);
            } catch (sheetErr) {
              console.warn('Google Sheets setup optional warning:', sheetErr);
            }
          }
          await loadAllCollections();
          setSyncStatus('Connected to Genzverse Backend Portal!');
          setTimeout(() => setSyncStatus(''), 4000);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    await logout();
    setIsAuthenticated(false);
    setIsEmailAuthorized(null);
    setAdminUser(null);
    setAccessToken(null);
    setApplications([]);
    setBrandInquiries([]);
    setVerticalEntries([]);
    setSponsorships([]);
  };

  const unsyncedCount = applications.filter((a) => !a.synced).length;

  const handleSyncPending = async () => {
    const token = accessToken || getAccessToken();
    if (!token || !spreadsheetId) {
      setErrorMsg('Re-sign in with Google Sheets access to sync, or use 1-Click CSV Export immediately.');
      return;
    }
    setIsSyncing(true);
    setSyncStatus('Syncing pending student applications to Google Sheets...');
    setErrorMsg('');
    try {
      const unsynced = applications.filter((a) => !a.synced);
      let count = 0;
      for (const app of unsynced) {
        const ok = await appendApplication(token, spreadsheetId, app);
        if (ok) {
          await markApplicationAsSyncedInFirestore(app.id);
          count++;
        }
      }
      await loadAllCollections();
      setSyncStatus(`Synced ${count} new student applications to Google Sheets.`);
      setTimeout(() => setSyncStatus(''), 4000);
    } catch {
      setErrorMsg('Sheets sync failed. Use CSV Export as an instant offline fallback.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Distinct cities across active tab for instant city-specific campaign sourcing (e.g. "Mumbai Only" / "Jaipur")
  const availableCities = useMemo(() => {
    const citySet = new Set<string>();
    applications.forEach((a) => a.city && citySet.add(a.city.trim()));
    verticalEntries.forEach((v) => v.city && citySet.add(v.city.trim()));
    sponsorships.forEach((s) => s.city && citySet.add(s.city.trim()));
    return ['ALL', ...Array.from(citySet).sort()];
  }, [applications, verticalEntries, sponsorships]);

  const matchesSearch = (values: (string | string[] | undefined)[]) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return values.some((v) =>
      Array.isArray(v) ? v.join(' ').toLowerCase().includes(q) : (v || '').toLowerCase().includes(q)
    );
  };

  const filteredApps = useMemo(
    () =>
      applications.filter(
        (a) =>
          (cityFilter === 'ALL' || (a.city || '').toLowerCase().includes(cityFilter.toLowerCase())) &&
          matchesSearch([a.fullName, a.email, a.collegeName, a.city, a.whatsapp, a.subjects, a.communities])
      ),
    [applications, cityFilter, searchQuery]
  );

  const filteredBrands = useMemo(
    () =>
      brandInquiries.filter((b) =>
        matchesSearch([b.companyName, b.contactName, b.workEmail, b.campaignType, b.targetCities, b.budgetRange])
      ),
    [brandInquiries, searchQuery]
  );

  const filteredVerticals = useMemo(
    () =>
      verticalEntries.filter(
        (v) =>
          (cityFilter === 'ALL' || (v.city || '').toLowerCase().includes(cityFilter.toLowerCase())) &&
          matchesSearch([v.fullName, v.email, v.city, v.vertical, v.collegeName, v.talentCategory, v.skills])
      ),
    [verticalEntries, cityFilter, searchQuery]
  );

  const filteredSponsorships = useMemo(
    () =>
      sponsorships.filter(
        (s) =>
          (cityFilter === 'ALL' || (s.city || '').toLowerCase().includes(cityFilter.toLowerCase())) &&
          matchesSearch([s.collegeName, s.city, s.contactName, s.eventName, s.sponsorshipType])
      ),
    [sponsorships, cityFilter, searchQuery]
  );

  const handleExportCurrentTab = () => {
    if (activeTab === 'applications') exportRecordsToCSV(filteredApps, 'genzverse_students');
    else if (activeTab === 'brands') exportRecordsToCSV(filteredBrands, 'genzverse_brand_leads');
    else if (activeTab === 'verticals') exportRecordsToCSV(filteredVerticals, 'genzverse_vertical_waitlist');
    else exportRecordsToCSV(filteredSponsorships, 'genzverse_college_sponsorships');
  };

  return (
    <div className="bg-white dark:bg-[#0a0a0a] text-black dark:text-white min-h-screen py-[6rem] px-[1.5em] md:px-[5em] flex flex-col">
      <div className="w-full max-w-7xl mx-auto flex-grow flex flex-col">
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-full px-4 py-1.5 mb-4 text-xs font-bold uppercase tracking-widest">
              <Database size="0.9rem" />
              <span>Genzverse Operations & CRM Backend</span>
            </div>
            <h1 className="font-canela text-[3rem] md:text-[4.5rem] font-bold leading-[0.95] tracking-tight uppercase">
              ORGANIZER <span className="italic font-light text-zinc-500">PORTAL.</span>
            </h1>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-3 bg-zinc-50 dark:bg-white/5 p-3 rounded-2xl border border-black/5 dark:border-white/10">
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold leading-tight">{adminUser?.displayName || 'Organizer'}</p>
                <p className="text-[0.65rem] font-mono text-zinc-500">{adminUser?.email}</p>
              </div>
              <button
                onClick={handleAdminLogout}
                className="bg-black text-white dark:bg-white dark:text-black rounded-xl px-4 py-2 font-bold text-[0.65rem] uppercase tracking-wider cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Status Alerts */}
        <AnimatePresence>
          {syncStatus && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-5 py-4 flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-xs font-medium"
            >
              <CheckCircle size="1.1rem" className="shrink-0" />
              <span>{syncStatus}</span>
            </motion.div>
          )}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-medium"
            >
              <AlertTriangle size="1.1rem" className="shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="glass-liquid-card rounded-[2.5rem] p-10 md:p-14 text-center max-w-[34rem] mx-auto border border-black/10 dark:border-white/10">
            <div className="w-16 h-16 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 mx-auto mb-6 flex items-center justify-center rounded-2xl">
              <Lock size="1.8rem" />
            </div>
            <h2 className="font-canela text-[2rem] font-bold mb-3">AUTHORIZED PERSONNEL ONLY</h2>
            <p className="text-zinc-500 text-xs md:text-sm mb-8">
              Server-enforced RBAC protects all student PII, B2B brand briefs, vertical waitlists, and college sponsorship requests.
            </p>
            <button
              onClick={handleAdminLogin}
              disabled={isLoading}
              className="w-full rounded-2xl px-6 py-4 font-bold text-xs uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Verifying Credentials...' : 'Sign In with Authorized Google Account'}
            </button>
          </div>
        ) : isEmailAuthorized === false ? (
          <div className="glass-liquid-card rounded-[2.5rem] p-10 text-center max-w-[34rem] mx-auto border border-red-500/20">
            <ShieldAlert size="2rem" className="text-red-500 mx-auto mb-4" />
            <h2 className="font-canela text-2xl font-bold text-red-500 mb-2">ACCESS DENIED</h2>
            <p className="text-xs text-zinc-400 mb-6">
              <strong>{adminUser?.email}</strong> is not whitelisted as a Genzverse Organizer. Firestore server rules also reject reads for unauthorized accounts.
            </p>
            <button
              onClick={handleAdminLogout}
              className="w-full border border-white/20 rounded-2xl px-6 py-3 text-xs font-bold uppercase cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-zinc-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Users size={13} /> Student Network
                </div>
                <div className="text-2xl font-bold mt-2">{applications.length}</div>
                <div className="text-[11px] text-amber-500 mt-1">{unsyncedCount} unsynced to Sheets</div>
              </div>
              <div className="bg-zinc-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Building2 size={13} /> B2B Brand Briefs
                </div>
                <div className="text-2xl font-bold mt-2">{brandInquiries.length}</div>
                <div className="text-[11px] text-[#FFB6D5] mt-1">
                  {brandInquiries.filter((b) => b.status === 'new').length} new leads
                </div>
              </div>
              <div className="bg-zinc-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Sparkles size={13} /> 4 New Verticals
                </div>
                <div className="text-2xl font-bold mt-2">{verticalEntries.length}</div>
                <div className="text-[11px] text-zinc-400 mt-1">Talent · Trips · City · Careers</div>
              </div>
              <div className="bg-zinc-50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Award size={13} /> College Sponsorships
                </div>
                <div className="text-2xl font-bold mt-2">{sponsorships.length}</div>
                <div className="text-[11px] text-emerald-500 mt-1">Fest & Stall Intake</div>
              </div>
            </div>

            {/* Action Toolbar + Tabs */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'applications', label: `Students (${applications.length})` },
                  { id: 'brands', label: `Brand Briefs (${brandInquiries.length})` },
                  { id: 'verticals', label: `4 Verticals (${verticalEntries.length})` },
                  { id: 'sponsorships', label: `Sponsorships (${sponsorships.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as OrganizerTab)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                      activeTab === tab.id
                        ? 'bg-black dark:bg-[#FFB6D5] text-white dark:text-[#08080C]'
                        : 'bg-black/5 dark:bg-white/5 text-zinc-500 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportCurrentTab}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl px-4 py-2.5 text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={14} /> Export CSV
                </button>
                {activeTab === 'applications' && unsyncedCount > 0 && (
                  <button
                    onClick={handleSyncPending}
                    disabled={isSyncing}
                    className="bg-amber-500/20 border border-amber-500/30 text-amber-500 rounded-xl px-4 py-2.5 text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet size={14} /> Sync Sheets ({unsyncedCount})
                  </button>
                )}
                {spreadsheetId && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-black/5 dark:bg-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase flex items-center gap-1.5"
                  >
                    Sheet <ExternalLink size={13} />
                  </a>
                )}
                <button
                  onClick={loadAllCollections}
                  disabled={isLoading}
                  className="bg-black/5 dark:bg-white/10 rounded-xl p-2.5 cursor-pointer"
                  title="Refresh Firestore Data"
                >
                  <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Instant City & College Filter Bar (Replaces "Anyone from Jaipur / Mumbai DM!") */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by college (e.g. Somaiya, Thakur), name, community (Gaming, DHH), or brand..."
                  className="w-full bg-zinc-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-[#FFB6D5]"
                />
              </div>
              {activeTab !== 'brands' && (
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="bg-zinc-100 dark:bg-[#12121A] border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c === 'ALL' ? 'All Cities / Hubs' : c}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Data Table */}
            <div className="border border-black/10 dark:border-white/10 rounded-3xl overflow-x-auto bg-zinc-50 dark:bg-[#0c0c0c]">
              {activeTab === 'applications' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-black/5 dark:bg-white/5 text-[11px] uppercase text-zinc-500">
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">City & College</th>
                      <th className="px-5 py-3.5">Communities</th>
                      <th className="px-5 py-3.5">WhatsApp</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5">
                    {filteredApps.map((app) => (
                      <tr key={app.id}>
                        <td className="px-5 py-3.5">
                          <div className="font-bold">{app.fullName}</div>
                          <div className="text-[11px] text-zinc-500 font-mono">{app.email}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold">{app.city}</div>
                          <div className="text-[11px] text-zinc-400">{app.collegeName} ({app.collegeYear})</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {(app.communities || [app.subjects || 'Main']).map((c) => (
                              <span key={c} className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <a
                            href={`https://wa.me/${normalizeWhatsApp(app.whatsapp)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-500 hover:underline font-semibold"
                          >
                            <MessageCircle size={13} /> {app.whatsapp}
                          </a>
                        </td>
                        <td className="px-5 py-3.5">
                          {app.synced ? (
                            <span className="text-emerald-500 font-bold inline-flex items-center gap-1">
                              <Check size={12} /> Synced
                            </span>
                          ) : (
                            <span className="text-amber-500 font-bold">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'brands' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-black/5 dark:bg-white/5 text-[11px] uppercase text-zinc-500">
                      <th className="px-5 py-3.5">Brand & Contact</th>
                      <th className="px-5 py-3.5">Campaign & Budget</th>
                      <th className="px-5 py-3.5">Target Cities</th>
                      <th className="px-5 py-3.5">Pipeline Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5">
                    {filteredBrands.map((b) => (
                      <tr key={b.id}>
                        <td className="px-5 py-3.5">
                          <div className="font-bold">{b.companyName}</div>
                          <div className="text-[11px] text-zinc-400">{b.contactName} · {b.workEmail} · {b.phone}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold">{b.campaignType}</div>
                          <div className="text-[11px] text-[#FFB6D5]">{b.budgetRange}</div>
                        </td>
                        <td className="px-5 py-3.5">{(b.targetCities || []).join(', ')}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={b.status}
                            onChange={async (e) => {
                              const next = e.target.value as BrandInquiryRecord['status'];
                              await updateBrandInquiryStatus(b.id, next);
                              loadAllCollections();
                            }}
                            className="bg-black/10 dark:bg-white/10 rounded-lg px-2 py-1 text-xs"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="proposal_sent">Proposal Sent</option>
                            <option value="won">Won</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'verticals' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-black/5 dark:bg-white/5 text-[11px] uppercase text-zinc-500">
                      <th className="px-5 py-3.5">Applicant</th>
                      <th className="px-5 py-3.5">Vertical</th>
                      <th className="px-5 py-3.5">City & Details</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5">
                    {filteredVerticals.map((v) => (
                      <tr key={v.id}>
                        <td className="px-5 py-3.5">
                          <div className="font-bold">{v.fullName}</div>
                          <div className="text-[11px] text-zinc-400">{v.whatsapp} · {v.email}</div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold uppercase text-[#FFB6D5]">{v.vertical.replace('_', ' ')}</td>
                        <td className="px-5 py-3.5">
                          <div>{v.city} {v.collegeName ? `· ${v.collegeName}` : ''}</div>
                          <div className="text-[11px] text-zinc-400">
                            {v.talentCategory || v.preferredDestination || v.roleType || v.whyJoin || '—'}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={v.status}
                            onChange={async (e) => {
                              await updateVerticalWaitlistStatus(v.id, e.target.value as VerticalWaitlistRecord['status']);
                              loadAllCollections();
                            }}
                            className="bg-black/10 dark:bg-white/10 rounded-lg px-2 py-1 text-xs"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="waitlisted">Waitlisted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeTab === 'sponsorships' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-black/5 dark:bg-white/5 text-[11px] uppercase text-zinc-500">
                      <th className="px-5 py-3.5">College & Event</th>
                      <th className="px-5 py-3.5">POC Contact</th>
                      <th className="px-5 py-3.5">Footfall & Date</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/5">
                    {filteredSponsorships.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3.5">
                          <div className="font-bold">{s.collegeName} ({s.city})</div>
                          <div className="text-[11px] text-zinc-400">{s.eventName}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div>{s.contactName} ({s.roleInCollege})</div>
                          <div className="text-[11px] text-emerald-500">{s.whatsapp}</div>
                        </td>
                        <td className="px-5 py-3.5">{s.expectedFootfall} · {s.eventDate}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={s.status}
                            onChange={async (e) => {
                              await updateSponsorshipRequestStatus(s.id, e.target.value as SponsorshipRequestRecord['status']);
                              loadAllCollections();
                            }}
                            className="bg-black/10 dark:bg-white/10 rounded-lg px-2 py-1 text-xs"
                          >
                            <option value="new">New</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="matched">Matched</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
