import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle, ArrowRight, Sparkles, Database, Lock, ShieldCheck, 
  RefreshCw, ExternalLink, FileSpreadsheet, AlertTriangle, Check, 
  ShieldAlert, Send
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { 
  googleSignIn, logout, initAuth, findSpreadsheet, createSpreadsheet, 
  appendApplication, getAccessToken, fetchApplicationsFromFirestore, 
  markApplicationAsSyncedInFirestore
} from '../lib/googleSheets';
import { User } from 'firebase/auth';

// Authorized organizer emails
const WHITELISTED_EMAILS = [
  'genz.c.booster@gmail.com',
  'admin@genzverse.com',
  'contact@genzverse.com',
  'advait@genzverse.com'
];

export const Organizer = () => {
  useSEO({
    title: "Organizer Portal | Genzverse Backend Management",
    description: "Secure workspace for Genzverse student leaders and organizers to manage applications and sync database with Google Sheets.",
    keywords: "organizer portal, admin backend, genzverse data"
  });

  // Organizer Portal State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isEmailAuthorized, setIsEmailAuthorized] = useState<boolean | null>(null);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [spreadsheetId, setSpreadsheetId] = useState<string>(localStorage.getItem('genzverse_spreadsheet_id') || '');
  const [sheetApplications, setSheetApplications] = useState<any[]>([]);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>('');

  const checkEmailAuthorized = (email: string | null): boolean => {
    if (!email) return false;
    const lowerEmail = email.toLowerCase();
    return WHITELISTED_EMAILS.includes(lowerEmail) || lowerEmail.endsWith('@genzverse.com');
  };

  // Setup Firebase Auth State Change Subscriber
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        const authorized = checkEmailAuthorized(user.email);
        setAdminUser(user);
        setAccessToken(token);
        setIsEmailAuthorized(authorized);
        setIsAuthenticated(true);

        if (authorized) {
          if (spreadsheetId) {
            loadApplicationsFromSheet(token, spreadsheetId);
          } else {
            autoConnectSpreadsheet(token);
          }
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
  }, [spreadsheetId]);

  const autoConnectSpreadsheet = async (token: string) => {
    try {
      const foundId = await findSpreadsheet(token);
      if (foundId) {
        setSpreadsheetId(foundId);
        localStorage.setItem('genzverse_spreadsheet_id', foundId);
        loadApplicationsFromSheet(token, foundId);
      }
    } catch (err) {
      console.error('Error auto-connecting spreadsheet:', err);
    }
  };

  const loadApplicationsFromSheet = async (token: string, sheetId: string) => {
    setIsLoadingSheet(true);
    setSheetError('');
    try {
      // Load all submissions globally from central Firestore database
      const apps = await fetchApplicationsFromFirestore();
      setSheetApplications(apps);
    } catch (err) {
      setSheetError('Failed to fetch applications from Firestore database. Please check your network or database permissions.');
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleAdminLogin = async () => {
    setIsLoadingSheet(true);
    setSheetError('');
    try {
      const result = await googleSignIn();
      if (result) {
        const authorized = checkEmailAuthorized(result.user.email);
        setAdminUser(result.user);
        setAccessToken(result.accessToken);
        setIsEmailAuthorized(authorized);
        setIsAuthenticated(true);
        
        if (authorized) {
          let activeSheetId = spreadsheetId;
          if (!activeSheetId) {
            try {
              const foundId = await findSpreadsheet(result.accessToken);
              if (foundId) {
                activeSheetId = foundId;
              } else {
                setSyncStatus('Initializing Google Sheet in your Drive...');
                activeSheetId = await createSpreadsheet(result.accessToken);
              }
              setSpreadsheetId(activeSheetId);
              localStorage.setItem('genzverse_spreadsheet_id', activeSheetId);
            } catch (sheetSetupErr: any) {
              console.warn('Google Drive/Sheets permission notice:', sheetSetupErr);
              setSheetError(
                sheetSetupErr?.message?.includes('insufficient') || sheetSetupErr?.message?.includes('403')
                  ? 'Note: Google Drive/Sheets scope is restricted or not authorized yet. Applications are still fully active & live in Cloud Firestore database below.'
                  : 'Could not auto-create Google Sheet. Applications are loaded directly from Cloud Firestore below.'
              );
            }
          }
          
          loadApplicationsFromSheet(result.accessToken, activeSheetId);
          if (!sheetError) {
            setSyncStatus('Connected with Organizer Portal successfully!');
            setTimeout(() => setSyncStatus(''), 4000);
          }
        }
      }
    } catch (err: any) {
      setSheetError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleAdminLogout = async () => {
    await logout();
    setIsAuthenticated(false);
    setIsEmailAuthorized(null);
    setAdminUser(null);
    setAccessToken(null);
    setSheetApplications([]);
  };

  const getUnsyncedCount = () => {
    return sheetApplications.filter((app: any) => !app.synced).length;
  };

  const handleSyncPending = async () => {
    const currentToken = accessToken || getAccessToken();
    if (!currentToken || !spreadsheetId) {
      setSheetError('Sign in with Google to sync pending submissions.');
      return;
    }
    
    setIsSyncing(true);
    setSyncStatus('Syncing student submissions to Google Sheet...');
    setSheetError('');

    try {
      const unsyncedApps = sheetApplications.filter((app: any) => !app.synced);
      
      let successCount = 0;
      for (const app of unsyncedApps) {
        const success = await appendApplication(currentToken, spreadsheetId, app);
        if (success) {
          await markApplicationAsSyncedInFirestore(app.id);
          app.synced = true;
          successCount++;
        }
      }

      await loadApplicationsFromSheet(currentToken, spreadsheetId);
      
      setSyncStatus(`Successfully synced ${successCount} applications to Google Sheet!`);
      setTimeout(() => setSyncStatus(''), 4000);
    } catch (err) {
      setSheetError('Sync failed. Please check your network or Google Sheets settings.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0a0a0a] text-black dark:text-white min-h-screen py-[6rem] px-[1.5em] md:px-[5em] flex flex-col transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto flex-grow flex flex-col">
        {/* Header section */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-full px-4 py-1.5 mb-4 text-[0.7rem] md:text-[0.75rem] font-soehne font-bold uppercase tracking-widest backdrop-blur-md transition-colors">
              <Database size="0.9rem" />
              <span>Genzverse Backend System</span>
            </div>
            <h1 className="font-canela text-[3.5rem] md:text-[5rem] lg:text-[5.5rem] font-bold leading-[0.95] tracking-tight text-black dark:text-white transition-colors uppercase">
              ORGANIZER <span className="italic font-light text-zinc-500">PORTAL.</span>
            </h1>
          </div>
          
          {isAuthenticated && (
            <div className="flex items-center gap-3 bg-zinc-50 dark:bg-white/5 p-3 rounded-2xl border border-black/5 dark:border-white/10 shadow-sm">
              {adminUser?.photoURL && (
                <img 
                  src={adminUser.photoURL} 
                  alt={adminUser.displayName || 'Admin'} 
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full border border-black/10 dark:border-white/10"
                />
              )}
              <div className="text-left hidden sm:block">
                <p className="text-xs font-soehne font-bold text-black dark:text-white leading-tight">
                  {adminUser?.displayName || 'Organizer'}
                </p>
                <p className="text-[0.65rem] font-mono text-zinc-500">{adminUser?.email}</p>
              </div>
              <button
                onClick={handleAdminLogout}
                className="bg-black text-white dark:bg-white dark:text-black hover:opacity-90 rounded-xl px-4 py-2 font-soehne font-bold text-[0.65rem] uppercase tracking-wider transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </motion.div>

        {/* Sync / Errors Feedback */}
        <AnimatePresence>
          {syncStatus && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-5 py-4 flex items-center gap-3 text-emerald-700 dark:text-emerald-400 font-soehne text-xs font-medium tracking-wide"
            >
              <CheckCircle size="1.1rem" className="text-emerald-500 flex-shrink-0" />
              <span>{syncStatus}</span>
            </motion.div>
          )}

          {sheetError && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 flex items-center gap-3 text-red-600 dark:text-red-400 font-soehne text-xs font-medium tracking-wide"
            >
              <AlertTriangle size="1.1rem" className="text-red-500 flex-shrink-0" />
              <span>{sheetError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content based on Authentication & Authorization Status */}
        <div className="w-full flex-grow">
          {!isAuthenticated ? (
            /* Login Form Container */
            <motion.div
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="glass-liquid-card rounded-[2.5rem] p-10 md:p-14 text-center max-w-[34rem] mx-auto border border-black/5 dark:border-white/10 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-[14rem] h-[14rem] bg-zinc-500/5 dark:bg-zinc-100/5 rounded-full -translate-y-1/2 -translate-x-1/2 blur-[4rem] pointer-events-none" />
              
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 flex items-center justify-center rounded-2xl">
                  <Lock size="1.8rem" />
                </div>
              </div>

              <h2 className="font-canela text-[2rem] md:text-[2.4rem] font-bold text-black dark:text-white tracking-tight mb-3">
                AUTHORIZED PERSONNEL ONLY
              </h2>
              <p className="font-soehne text-zinc-500 dark:text-zinc-400 text-xs md:text-sm max-w-[26rem] mx-auto leading-relaxed mb-8">
                Welcome to the Genzverse Admin dashboard. Sign in with your authorized Google organizer account to access, view, and synchronize student submissions.
              </p>

              <button
                onClick={handleAdminLogin}
                disabled={isLoadingSheet}
                className="w-full hover:shadow-lg rounded-2xl px-6 py-4 font-soehne font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-3.5 transition-all cursor-pointer bg-black dark:bg-white text-white dark:text-black border border-transparent disabled:opacity-50"
              >
                {isLoadingSheet ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
                    Checking credentials...
                  </>
                ) : (
                  <>
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Sign In with Google</span>
                  </>
                )}
              </button>
            </motion.div>
          ) : isEmailAuthorized === false ? (
            /* Access Denied Container */
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-liquid-card rounded-[2.5rem] p-10 md:p-14 text-center max-w-[34rem] mx-auto border border-red-500/10 dark:border-red-500/20 relative overflow-hidden bg-red-500/[0.01]"
            >
              <div className="absolute top-0 left-0 w-[14rem] h-[14rem] bg-red-500/5 rounded-full -translate-y-1/2 -translate-x-1/2 blur-[4rem] pointer-events-none" />
              
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center rounded-2xl">
                  <ShieldAlert size="1.8rem" />
                </div>
              </div>

              <h2 className="font-canela text-[2rem] md:text-[2.4rem] font-bold text-red-600 dark:text-red-500 tracking-tight mb-3">
                ACCESS DENIED
              </h2>
              <p className="font-soehne text-zinc-500 dark:text-zinc-400 text-xs md:text-sm max-w-[26rem] mx-auto leading-relaxed mb-4">
                Your Google account (<strong className="font-semibold text-black dark:text-white">{adminUser?.email}</strong>) is not recognized as an authorized Genzverse Organizer.
              </p>
              <p className="font-soehne text-zinc-400 text-[11px] leading-relaxed mb-8">
                If you believe this is an error, please log out and connect using your official administrator credentials or contact the lead web developer.
              </p>

              <button
                onClick={handleAdminLogout}
                className="w-full hover:bg-zinc-100 dark:hover:bg-white/10 border border-black/10 dark:border-white/15 rounded-2xl px-6 py-4 font-soehne font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer bg-transparent text-black dark:text-white"
              >
                Sign Out & Switch Account
              </button>
            </motion.div>
          ) : (
            /* Authorized Management Dashboard */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Google Sheets Database Connection Panel */}
              <div className="glass-liquid-card rounded-[2.5rem] p-8 md:p-12 border border-black/5 dark:border-white/10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-[14rem] h-[14rem] bg-emerald-500/[0.03] rounded-full -translate-y-1/2 -translate-x-1/2 blur-[4rem] pointer-events-none" />
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-black/10 dark:border-white/10 mb-8">
                  <div>
                    <h2 className="font-canela text-[1.8rem] md:text-[2.2rem] font-bold text-black dark:text-white tracking-tight leading-none">
                      Google Sheets <span className="italic text-zinc-600 dark:text-zinc-400 font-normal">Integration Status</span>
                    </h2>
                    <p className="font-soehne text-zinc-500 dark:text-zinc-400 text-xs md:text-sm mt-2 max-w-[28rem] leading-relaxed">
                      All new student applications are safely collected in real-time in the central Firestore cloud database. Synchronize your pending data with your Google Drive Spreadsheet here.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start lg:self-auto">
                    <a
                      href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-black dark:bg-white text-white dark:text-black hover:opacity-90 rounded-2xl px-5 py-3.5 font-soehne font-bold text-[0.7rem] uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                    >
                      Open Google Sheet
                      <ExternalLink size="0.8rem" />
                    </a>
                    <button
                      onClick={() => loadApplicationsFromSheet(accessToken!, spreadsheetId)}
                      disabled={isLoadingSheet}
                      className="bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 rounded-2xl p-3.5 transition-all text-black dark:text-white disabled:opacity-50 cursor-pointer"
                      title="Refresh data"
                    >
                      <RefreshCw size="1.1rem" className={isLoadingSheet ? "animate-spin" : ""} />
                    </button>
                  </div>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-zinc-50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-3xl p-6">
                    <h4 className="font-soehne text-[0.7rem] text-zinc-400 font-bold uppercase tracking-widest mb-1">
                      Synchronization
                    </h4>
                    <div className="flex items-center justify-between mt-3">
                      {getUnsyncedCount() > 0 ? (
                        <>
                          <div>
                            <p className="font-canela text-xl md:text-2xl font-bold text-amber-600 dark:text-amber-400 leading-none">
                              {getUnsyncedCount()} Pending
                            </p>
                            <p className="font-soehne text-zinc-500 text-[0.65rem] mt-1">
                              New entries waiting to sync.
                            </p>
                          </div>
                          <button
                            onClick={handleSyncPending}
                            disabled={isSyncing}
                            className="bg-amber-600/20 hover:bg-amber-600/30 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-500/20 text-amber-700 dark:text-amber-400 px-4 py-2.5 rounded-xl font-soehne font-bold text-[0.65rem] uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                          >
                            <RefreshCw size="0.8rem" className={isSyncing ? "animate-spin" : ""} />
                            Sync Sheet
                          </button>
                        </>
                      ) : (
                        <>
                          <div>
                            <p className="font-canela text-xl md:text-2xl font-bold text-emerald-600 dark:text-emerald-400 leading-none">
                              Up-to-Date
                            </p>
                            <p className="font-soehne text-zinc-500 text-[0.65rem] mt-1">
                              Database fully synced.
                            </p>
                          </div>
                          <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
                            <Check size="1rem" />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-zinc-50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-3xl p-6">
                    <h4 className="font-soehne text-[0.7rem] text-zinc-400 font-bold uppercase tracking-widest mb-1">
                      TOTAL SUBMISSIONS
                    </h4>
                    <p className="font-canela text-xl md:text-2xl font-bold text-black dark:text-white mt-3 leading-none">
                      {sheetApplications.length} Applications
                    </p>
                    <p className="font-soehne text-zinc-500 text-[0.65rem] mt-1">
                      Candidates registered in Cloud Database.
                    </p>
                  </div>

                  <div className="bg-zinc-50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-3xl p-6 col-span-1 sm:col-span-2 lg:col-span-1">
                    <h4 className="font-soehne text-[0.7rem] text-zinc-400 font-bold uppercase tracking-widest mb-1">
                      SPREADSHEET NAME
                    </h4>
                    <div className="flex items-center gap-2.5 mt-3">
                      <FileSpreadsheet className="text-emerald-600 dark:text-emerald-400 shrink-0" size="1.2rem" />
                      <p className="font-soehne font-bold text-sm text-black dark:text-white truncate">
                        Genzverse Applications
                      </p>
                    </div>
                    <p className="font-soehne text-zinc-500 text-[0.65rem] mt-1 truncate">
                      ID: {spreadsheetId || 'None'}
                    </p>
                  </div>
                </div>

                {/* Submissions Table Preview */}
                <div className="border border-black/5 dark:border-white/10 rounded-3xl overflow-hidden bg-zinc-50 dark:bg-[#0c0c0c]">
                  <div className="px-6 py-4 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
                    <h4 className="font-soehne text-[0.75rem] text-black dark:text-white font-bold uppercase tracking-widest">
                      Student Applications Database
                    </h4>
                    <span className="text-[0.65rem] font-soehne text-zinc-500 uppercase tracking-widest">
                      Cloud Firestore Storage
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    {isLoadingSheet ? (
                      <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
                        <div className="w-7 h-7 border-2 border-black dark:border-white border-t-transparent rounded-full animate-spin" />
                        <p className="font-soehne text-zinc-500 text-xs tracking-wider uppercase">
                          Retrieving students list...
                        </p>
                      </div>
                    ) : sheetApplications.length === 0 ? (
                      <div className="p-16 text-center text-zinc-400 font-soehne text-xs">
                        No student application records found in the database.
                      </div>
                    ) : (
                      <table className="w-full text-left font-soehne text-xs border-collapse">
                        <thead>
                          <tr className="bg-black/5 dark:bg-white/5 border-b border-black/5 dark:border-white/5 text-[0.65rem] font-bold text-zinc-500 uppercase tracking-wider">
                            <th className="px-6 py-3.5">Name</th>
                            <th className="px-6 py-3.5">Email</th>
                            <th className="px-6 py-3.5">Phone (WhatsApp)</th>
                            <th className="px-6 py-3.5">City</th>
                            <th className="px-6 py-3.5">College</th>
                            <th className="px-6 py-3.5">Year</th>
                            <th className="px-6 py-3.5">Superpower</th>
                            <th className="px-6 py-3.5">Sync</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5 dark:divide-white/5 text-zinc-700 dark:text-zinc-300">
                          {sheetApplications.map((app, index) => (
                            <tr key={app.id ? `${app.id}-${index}` : `app-${index}`} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                              <td className="px-6 py-4 font-bold text-black dark:text-white">{app.fullName}</td>
                              <td className="px-6 py-4 font-mono">{app.email}</td>
                              <td className="px-6 py-4">{app.whatsapp}</td>
                              <td className="px-6 py-4 font-bold">{app.city || 'N/A'}</td>
                              <td className="px-6 py-4 truncate max-w-[12rem]">{app.collegeName}</td>
                              <td className="px-6 py-4">{app.collegeYear}</td>
                              <td className="px-6 py-4">
                                <span className="inline-block bg-black/5 dark:bg-white/10 rounded-full px-2.5 py-1 text-[10px] font-medium border border-black/10 dark:border-white/10">
                                  {app.superpower}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {app.synced ? (
                                  <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[9px] tracking-wider">
                                    <Check size="0.75rem" /> Synced
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold uppercase text-[9px] tracking-wider animate-pulse">
                                    Pending
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
