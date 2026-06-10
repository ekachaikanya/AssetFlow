/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Cloud, 
  Database, 
  ShieldCheck, 
  RefreshCw, 
  LogIn, 
  LogOut, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  Server,
  FileCheck
} from "lucide-react";
import { doc, getDocFromServer, getDocs, collection, writeBatch } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../lib/firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { Asset, User, Location, License, AuditLog, Notification } from "../types";

interface FirebaseTabProps {
  assets: Asset[];
  users: User[];
  locations: Location[];
  licenses: License[];
  logs: AuditLog[];
  notifications: Notification[];
  isCloudMode: boolean;
  setIsCloudMode: (mode: boolean) => void;
  language: "en" | "th";
  t: any;
  onRefreshFromCloud: () => Promise<void>;
  localCount: {
    assets: number;
    users: number;
    locations: number;
    licenses: number;
    logs: number;
    notifications: number;
  };
}

export default function FirebaseTab({
  assets,
  users,
  locations,
  licenses,
  logs,
  notifications,
  isCloudMode,
  setIsCloudMode,
  language,
  t,
  onRefreshFromCloud,
  localCount
}: FirebaseTabProps) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [cloudStats, setCloudStats] = useState({
    assets: 0,
    users: 0,
    locations: 0,
    licenses: 0,
    logs: 0,
    notifications: 0
  });
  const [checkingStats, setCheckingStats] = useState(false);
  const [connectionOk, setConnectionOk] = useState<boolean | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        setIsCloudMode(true);
        testDbConnection();
        fetchCloudStats();
      } else {
        setIsCloudMode(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const testDbConnection = async () => {
    try {
      // Validate connection to Firestore using server fetch constraint from skill
      await getDocFromServer(doc(db, "test", "connection"));
      setConnectionOk(true);
    } catch (error) {
      setConnectionOk(false);
      console.warn("Firestore connectivity warning:", error);
    }
  };

  const fetchCloudStats = async () => {
    if (!auth.currentUser) return;
    setCheckingStats(true);
    try {
      const colls = ["assets", "users", "locations", "licenses", "logs", "notifications"];
      const stats = { assets: 0, users: 0, locations: 0, licenses: 0, logs: 0, notifications: 0 };
      
      for (const colName of colls) {
        try {
          const snapshot = await getDocs(collection(db, colName));
          stats[colName as keyof typeof stats] = snapshot.size;
        } catch (e) {
          console.error(`Error reading statistical count for prefix ${colName}:`, e);
        }
      }
      setCloudStats(stats);

      // Auto-seed if the cloud database has 0 items across all collections
      const totalDocsCount = stats.assets + stats.users + stats.locations + stats.licenses + stats.logs + stats.notifications;
      if (totalDocsCount === 0 && auth.currentUser) {
        console.log("Empty Firestore database detected. Triggering auto-seed of mockData...");
        await handleSeedDatabase();
      }
    } catch (error) {
      console.error("Failed fetching statistics:", error);
    } finally {
      setCheckingStats(false);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCloudStats({ assets: 0, users: 0, locations: 0, licenses: 0, logs: 0, notifications: 0 });
      setConnectionOk(null);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  async function handleSeedDatabase() {
    const activeUser = user || auth.currentUser;
    if (!activeUser) return;
    setSyncing(true);
    setSyncSuccess(false);
    try {
      // Dynamic upload using batch writes to ensure safety
      const batch = writeBatch(db);

      // 1. Users
      users.forEach((item) => {
        const ref = doc(db, "users", item.id);
        batch.set(ref, item);
      });

      // 2. Assets
      assets.forEach((item) => {
        const ref = doc(db, "assets", item.id);
        batch.set(ref, item);
      });

      // 3. Locations
      locations.forEach((item) => {
        const ref = doc(db, "locations", item.id);
        batch.set(ref, item);
      });

      // 4. Licenses
      licenses.forEach((item) => {
        const ref = doc(db, "licenses", item.id);
        batch.set(ref, item);
      });

      // 5. Logs
      // To prevent massive collections write overhead, take the last 20 elements
      logs.slice(0, 20).forEach((item) => {
        const ref = doc(db, "logs", item.id);
        batch.set(ref, item);
      });

      // 6. Notifications
      notifications.forEach((item) => {
        const ref = doc(db, "notifications", item.id);
        batch.set(ref, item);
      });

      // Extra: set the bootstrapped profile
      const userRef = doc(db, "users", "USR-001");
      batch.set(userRef, {
        id: "USR-001",
        name: activeUser.displayName || "Ekachai K.",
        email: activeUser.email || "ekachai.k@bu.ac.th",
        department: "Computer Engineering",
        role: "administrator",
        avatar: activeUser.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        status: "active",
        phone: "+66 81-234-5678"
      }, { merge: true });

      // Build extra test document 
      const testRef = doc(db, "test", "connection");
      batch.set(testRef, { timestamp: new Date().toISOString(), status: "active" });

      await batch.commit();
      setSyncSuccess(true);
      
      // Update counters
      const secureStats = {
        assets: assets.length,
        users: users.length,
        locations: locations.length,
        licenses: licenses.length,
        logs: Math.min(20, logs.length),
        notifications: notifications.length
      };
      setCloudStats(secureStats);
      await onRefreshFromCloud();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "bulk-seed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div id="firebase-tab-view" className="space-y-6">
      
      {/* Header Summary */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-4 items-start">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
              <Cloud className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.firebaseTitle}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">{t.firebaseSub}</p>
            </div>
          </div>
          <div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ring-1 ${
              isCloudMode 
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20" 
                : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 ring-amber-600/20"
            }`}>
              <Database className="w-3.5 h-3.5" />
              {isCloudMode ? t.firebaseModeCloud : t.firebaseModeLocal}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Auth Panel */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between min-h-[220px]">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                {t.firebaseAuthTitle || "Google Cloud Authentication"}
              </h3>

              {loading ? (
                <div className="flex items-center gap-3 py-4">
                  <RefreshCw className="w-5 h-5 text-slate-400 animate-spin" />
                  <span className="text-xs text-slate-500">{t.firebaseCheckingStatus || "Checking cloud connection..."}</span>
                </div>
              ) : user ? (
                <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-150 dark:border-slate-800">
                  <img 
                    src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"} 
                    alt={user.displayName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full border-2 border-indigo-500"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-105">{user.displayName}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{user.email}</p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        {t.firebaseUserTag}
                      </span>
                      {connectionOk === true && (
                        <span className="text-[9px] bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-700 dark:text-sky-400 px-2 py-0.5 rounded-md font-bold">
                          {t.firebaseVerified || "Firestore Connected Successfully"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex gap-3 text-slate-700 dark:text-slate-350">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-800 dark:text-amber-450">{t.firebaseOfflineMode || "Local Sandbox Mode (Cloud Offline)"}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {t.firebaseDisabledAuthNotice}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {!user ? (
                <button
                  id="fb-login-btn"
                  onClick={handleLogin}
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm shadow-indigo-600/10 cursor-pointer disabled:opacity-50 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  {t.firebaseBtnLogin}
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    id="fb-logout-btn"
                    onClick={handleLogout}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-250 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    {t.firebaseBtnLogout}
                  </button>
                  <button
                    id="fb-sync-stats-btn"
                    onClick={fetchCloudStats}
                    disabled={checkingStats}
                    className="p-2 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-105 dark:border-indigo-900 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-400 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center"
                    title="Refresh DB counters"
                  >
                    <RefreshCw className={`w-4 h-4 ${checkingStats ? "animate-spin" : ""}`} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sync Trigger Utility */}
          {user && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <RefreshCw className="w-4 h-4 text-indigo-500" />
                {t.firebaseSyncLabel}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 max-w-xl leading-relaxed">
                {t.firebaseSyncDesc}
              </p>

              {syncSuccess && (
                <div className="mb-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl flex gap-3 text-emerald-805 dark:text-emerald-400">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-xs font-semibold">{t.firebaseSyncSuccess}</span>
                </div>
              )}

              <button
                id="fb-seed-btn"
                onClick={handleSeedDatabase}
                disabled={syncing}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? (t.firebaseSeedingProgress || "Uploading data to Cloud...") : t.firebaseBtnSeed}
              </button>
            </div>
          )}
        </div>

        {/* Database Stats Counters */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Server className="w-4 h-4 text-indigo-500" />
              {t.firebaseStatusLabel}
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.tabAssets}</span>
                <span className="font-mono font-bold text-indigo-650 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.assets} / ${localCount.assets}` : `${localCount.assets} (Local)`}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.tabUsers}</span>
                <span className="font-mono font-bold text-indigo-650 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.users} / ${localCount.users}` : `${localCount.users} (Local)`}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.tabLocations}</span>
                <span className="font-mono font-bold text-indigo-650 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.locations} / ${localCount.locations}` : `${localCount.locations} (Local)`}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.tabLicenses}</span>
                <span className="font-mono font-bold text-indigo-650 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.licenses} / ${localCount.licenses}` : `${localCount.licenses} (Local)`}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.tabAudit}</span>
                <span className="font-mono font-bold text-indigo-650 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.logs} / ${localCount.logs}` : `${localCount.logs} (Local)`}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 text-xs border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t.firebaseAlertNotifications || "Alert Notifications"}</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {isCloudMode ? `${cloudStats.notifications} / ${localCount.notifications}` : `${localCount.notifications} (Local)`}
                </span>
              </div>
            </div>

            {isCloudMode && (
              <div className="mt-4 p-3 rounded-xl bg-indigo-50/25 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/40 text-[10px] text-slate-550 dark:text-slate-400 flex gap-2">
                <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>
                  {t.firebaseStatusCaption || "Showing Cloud documents / Local fallback cache size. When cloud changes happen, the UI updates instantly."}
                </span>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
