/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Bell, 
  Search, 
  Sparkles, 
  ShieldAlert, 
  Check, 
  X,
  Info
} from "lucide-react";

import { 
  mockUsers, 
  mockAssets, 
  mockLocations, 
  mockLicenses, 
  mockLogs, 
  mockNotifications 
} from "./data/mockData";
import { 
  User, 
  Asset, 
  Location, 
  License, 
  AuditLog, 
  Notification 
} from "./types";

import { translations, Language } from "./utils/translations";
import Sidebar from "./components/Sidebar";
import DashboardTab from "./components/DashboardTab";
import AssetsTab from "./components/AssetsTab";
import UsersTab from "./components/UsersTab";
import LocationsTab from "./components/LocationsTab";
import LicensesTab from "./components/LicensesTab";
import AuditLogsTab from "./components/AuditLogsTab";
import ImportExportTab from "./components/ImportExportTab";
import ReportsTab from "./components/ReportsTab";

import { collection, doc, setDoc, deleteDoc, onSnapshot, getDocs } from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import FirebaseTab from "./components/FirebaseTab";
import LoginScreen from "./components/LoginScreen";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab ] = useState("dashboard");

  // Language & Theme Settings States
  const [language, setLanguage] = useState<Language>("en");
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");

  // Firebase state
  const [isCloudMode, setIsCloudMode] = useState(false);

  // State Declarations (Loaded from LocalStorage with clean Fallback to presets)
  const [assets, setAssets] = useState<Asset[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Simulated Authentication Active Profile (Default to Administrator "Ekachai K")
  const [currentUserId, setCurrentUserId] = useState(() => {
    return localStorage.getItem("assetflow_authenticated_id") || "USR-001";
  });
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("assetflow_authenticated") === "true";
  });
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLoginLocal = (userId: string) => {
    setCurrentUserId(userId);
    setIsAuthenticated(true);
    localStorage.setItem("assetflow_authenticated", "true");
    localStorage.setItem("assetflow_authenticated_id", userId);

    const selectedUser = users.find(u => u.id === userId) || mockUsers[0];
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      userEmail: selectedUser.email,
      action: "Local Admin Bypass Login",
      targetType: "User",
      targetId: selectedUser.id,
      targetName: selectedUser.name,
      details: `${selectedUser.name} signed in successfully via Local Admin bypass panel.`
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleLoginGoogle = async () => {
    setGoogleLoading(true);
    try {
      const { signInWithPopup, GoogleAuthProvider } = await import("firebase/auth");
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Google authentication error:", e);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (isCloudMode) {
        const { signOut } = await import("firebase/auth");
        await signOut(auth);
      }
      setIsAuthenticated(false);
      localStorage.removeItem("assetflow_authenticated");
      localStorage.removeItem("assetflow_authenticated_id");
      setActiveTab("dashboard");
    } catch (e) {
      console.error("Log out transaction failure:", e);
    }
  };

  // Initialize and load states
  useEffect(() => {
    const cachedAssets = localStorage.getItem("assetflow_assets_v2");
    const cachedUsers = localStorage.getItem("assetflow_users_v2");
    const cachedLocations = localStorage.getItem("assetflow_locations_v2");
    const cachedLicenses = localStorage.getItem("assetflow_licenses_v2");
    const cachedLogs = localStorage.getItem("assetflow_logs_v2");
    const cachedNotifications = localStorage.getItem("assetflow_notifications_v2");

    if (cachedAssets) setAssets(JSON.parse(cachedAssets));
    else setAssets(mockAssets);

    if (cachedUsers) setUsers(JSON.parse(cachedUsers));
    else setUsers(mockUsers);

    if (cachedLocations) setLocations(JSON.parse(cachedLocations));
    else setLocations(mockLocations);

    if (cachedLicenses) setLicenses(JSON.parse(cachedLicenses));
    else setLicenses(mockLicenses);

    if (cachedLogs) setLogs(JSON.parse(cachedLogs));
    else setLogs(mockLogs);

    if (cachedNotifications) setNotifications(JSON.parse(cachedNotifications));
    else setNotifications(mockNotifications);

    const cachedLanguage = localStorage.getItem("assetflow_language");
    if (cachedLanguage === "en" || cachedLanguage === "th") {
      setLanguage(cachedLanguage as Language);
    }

    const cachedTheme = localStorage.getItem("assetflow_theme");
    if (cachedTheme === "light" || cachedTheme === "dark" || cachedTheme === "system") {
      setTheme(cachedTheme as "light" | "dark" | "system");
    }
  }, []);

  // Listen for Firebase Auth Authentication change to set Cloud Mode
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setIsCloudMode(true);
        // Switch mock user USR-001 ID's profile stats dynamically to current verified admin google values!
        setUsers(prev => prev.map(u => u.id === "USR-001" ? {
          ...u,
          name: currentUser.displayName || u.name,
          email: currentUser.email || u.email,
          avatar: currentUser.photoURL || u.avatar
        } : u));
      } else {
        setIsCloudMode(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Synchronize Firestore to State when in Live Cloud Mode
  useEffect(() => {
    if (!isCloudMode || !auth.currentUser) return;

    // Listen to Assets of Firestore
    const unsubAssets = onSnapshot(collection(db, "assets"), (snapshot) => {
      const items: Asset[] = [];
      snapshot.forEach(doc => items.push(doc.data() as Asset));
      if (items.length > 0) {
        setAssets(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "assets");
    });

    // Listen to Users of Firestore
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const items: User[] = [];
      snapshot.forEach(doc => items.push(doc.data() as User));
      if (items.length > 0) {
        setUsers(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "users");
    });

    // Listen to Locations of Firestore
    const unsubLocations = onSnapshot(collection(db, "locations"), (snapshot) => {
      const items: Location[] = [];
      snapshot.forEach(doc => items.push(doc.data() as Location));
      if (items.length > 0) {
        setLocations(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "locations");
    });

    // Listen to Licenses of Firestore
    const unsubLicenses = onSnapshot(collection(db, "licenses"), (snapshot) => {
      const items: License[] = [];
      snapshot.forEach(doc => items.push(doc.data() as License));
      if (items.length > 0) {
        setLicenses(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "licenses");
    });

    // Listen to Logs of Firestore
    const unsubLogs = onSnapshot(collection(db, "logs"), (snapshot) => {
      const items: AuditLog[] = [];
      snapshot.forEach(doc => items.push(doc.data() as AuditLog));
      if (items.length > 0) {
        items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setLogs(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "logs");
    });

    // Listen to Notifications of Firestore
    const unsubNotifications = onSnapshot(collection(db, "notifications"), (snapshot) => {
      const items: Notification[] = [];
      snapshot.forEach(doc => items.push(doc.data() as Notification));
      if (items.length > 0) {
        setNotifications(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "notifications");
    });

    return () => {
      unsubAssets();
      unsubUsers();
      unsubLocations();
      unsubLicenses();
      unsubLogs();
      unsubNotifications();
    };
  }, [isCloudMode]);

  // Handle manual programmatic pull
  const handleRefreshFromCloud = async () => {
    try {
      const colAssets = await getDocs(collection(db, "assets"));
      const itemsAssets: Asset[] = [];
      colAssets.forEach(doc => itemsAssets.push(doc.data() as Asset));
      if (itemsAssets.length > 0) setAssets(itemsAssets);

      const colUsers = await getDocs(collection(db, "users"));
      const itemsUsers: User[] = [];
      colUsers.forEach(doc => itemsUsers.push(doc.data() as User));
      if (itemsUsers.length > 0) setUsers(itemsUsers);

      const colLocations = await getDocs(collection(db, "locations"));
      const itemsLocations: Location[] = [];
      colLocations.forEach(doc => itemsLocations.push(doc.data() as Location));
      if (itemsLocations.length > 0) setLocations(itemsLocations);

      const colLicenses = await getDocs(collection(db, "licenses"));
      const itemsLicenses: License[] = [];
      colLicenses.forEach(doc => itemsLicenses.push(doc.data() as License));
      if (itemsLicenses.length > 0) setLicenses(itemsLicenses);

      const colLogs = await getDocs(collection(db, "logs"));
      const itemsLogs: AuditLog[] = [];
      colLogs.forEach(doc => itemsLogs.push(doc.data() as AuditLog));
      if (itemsLogs.length > 0) {
        itemsLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setLogs(itemsLogs);
      }

      const colNotifications = await getDocs(collection(db, "notifications"));
      const itemsNotifications: Notification[] = [];
      colNotifications.forEach(doc => itemsNotifications.push(doc.data() as Notification));
      if (itemsNotifications.length > 0) setNotifications(itemsNotifications);
    } catch (e) {
      console.error("Cloud fetching error:", e);
    }
  };

  // Sync Language and Theme to localStorage & document classes
  useEffect(() => {
    localStorage.setItem("assetflow_language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("assetflow_theme", theme);
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  useEffect(() => {
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (theme === "system") {
        const root = window.document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(e.matches ? "dark" : "light");
      }
    };
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme]);

  // Save changes to localStorage on states update
  useEffect(() => {
    if (assets.length > 0) localStorage.setItem("assetflow_assets_v2", JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    if (users.length > 0) localStorage.setItem("assetflow_users_v2", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (locations.length > 0) localStorage.setItem("assetflow_locations_v2", JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    if (licenses.length > 0) localStorage.setItem("assetflow_licenses_v2", JSON.stringify(licenses));
  }, [licenses]);

  useEffect(() => {
    if (logs.length > 0) localStorage.setItem("assetflow_logs_v2", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    if (notifications.length > 0) localStorage.setItem("assetflow_notifications_v2", JSON.stringify(notifications));
  }, [notifications]);

  // Find Currently Authenticated Simulated Profile
  const currentUser = users.find(u => u.id === currentUserId) || mockUsers[0];

  const t = translations[language];

  // Helper code to record transaction logs dynamically
  const recordLog = (action: string, type: AuditLog["targetType"], targetId: string, name: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      userEmail: currentUser.email,
      action,
      targetType: type,
      targetId,
      targetName: name,
      details
    };
    setLogs(prev => [newLog, ...prev]);
    if (isCloudMode) {
      setDoc(doc(db, "logs", newLog.id), newLog).catch(e => handleFirestoreError(e, OperationType.CREATE, `logs/${newLog.id}`));
    }
  };

  // --- CORE SYSTEM ACTIONS & MUTATIONS ---

  // 1. ASSET CRUD ACTIONS
  const handleAddAsset = (newAsset: Omit<Asset, "id">) => {
    const generatedId = `AST-2026-${Math.floor(100 + Math.random() * 900)}`;
    const fullAsset: Asset = { ...newAsset, id: generatedId };
    
    setAssets(prev => [fullAsset, ...prev]);
    if (isCloudMode) {
      setDoc(doc(db, "assets", generatedId), fullAsset).catch(e => handleFirestoreError(e, OperationType.CREATE, `assets/${generatedId}`));
    }
    recordLog(
      "Add New Asset",
      "Asset",
      generatedId,
      fullAsset.name,
      `Successfully logged hardware item ${fullAsset.brand} ${fullAsset.name} into the inventory under category: ${fullAsset.category}`
    );
  };

  const handleUpdateAsset = (id: string, updatedFields: Partial<Asset>) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, ...updatedFields } : a));
    const origin = assets.find(a => a.id === id);
    if (!origin) return;

    if (isCloudMode) {
      const nextAsset = { ...origin, ...updatedFields };
      setDoc(doc(db, "assets", id), nextAsset).catch(e => handleFirestoreError(e, OperationType.UPDATE, `assets/${id}`));
    }

    recordLog(
      "Update Asset Details",
      "Asset",
      id,
      origin.name,
      `Updated hardware specifications and operational profile details for ${origin.brand} ${origin.name}.`
    );
  };

  const handleDeleteAsset = (id: string) => {
    const origin = assets.find(a => a.id === id);
    if (!origin) return;

    setAssets(prev => prev.filter(a => a.id !== id));
    if (isCloudMode) {
      deleteDoc(doc(db, "assets", id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `assets/${id}`));
    }
    recordLog(
      "Remove Asset Completely",
      "Asset",
      id,
      origin.name,
      `Purged hardware device completely from the registry catalog.`
    );
  };

  // 2. CHECK-OUT / CHECK-IN SYSTEM ALLOCATION ACTIONS
  const handleCheckoutAsset = (assetId: string, userId: string, locationId: string) => {
    const assignee = users.find(u => u.id === userId);
    const destination = locations.find(loc => loc.id === locationId);
    const asset = assets.find(a => a.id === assetId);

    if (!assignee || !destination || !asset) return;

    setAssets(prev => prev.map(a => a.id === assetId ? { 
      ...a, 
      status: "Checked_Out", 
      assigneeId: userId,
      locationId: locationId
    } : a));

    if (isCloudMode) {
      const updatedAsset = { ...asset, status: "Checked_Out" as const, assigneeId: userId, locationId };
      setDoc(doc(db, "assets", assetId), updatedAsset).catch(e => handleFirestoreError(e, OperationType.UPDATE, `assets/${assetId}`));
    }

    recordLog(
      "Check-out Equipment",
      "Asset",
      assetId,
      asset.name,
      `Assigned machine terminal to simulated operator ${assignee.name} placed in office space: ${destination.room}.`
    );
  };

  const handleReturnAsset = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    setAssets(prev => prev.map(a => a.id === assetId ? { 
      ...a, 
      status: "Available", 
      assigneeId: null 
    } : a));

    if (isCloudMode) {
      const updatedAsset = { ...asset, status: "Available" as const, assigneeId: null, locationId: null };
      setDoc(doc(db, "assets", assetId), updatedAsset).catch(e => handleFirestoreError(e, OperationType.UPDATE, `assets/${assetId}`));
    }

    recordLog(
      "Return Equipment To Hub",
      "Asset",
      assetId,
      asset.name,
      `Physical asset returned to main campus storage hub and marked as Available.`
    );
  };

  // 3. STAFF USERS ROSTER ACTIONS
  const handleAddUser = (payload: Omit<User, "id">) => {
    const generatedId = `USR-${Math.floor(100 + Math.random() * 900)}`;
    const fullUser: User = { ...payload, id: generatedId };

    setUsers(prev => [...prev, fullUser]);
    if (isCloudMode) {
      setDoc(doc(db, "users", generatedId), fullUser).catch(e => handleFirestoreError(e, OperationType.CREATE, `users/${generatedId}`));
    }
    recordLog(
      "Add Staff Member",
      "User",
      generatedId,
      fullUser.name,
      `Registered personnel profile ${fullUser.name} as role: ${fullUser.role} in department: ${fullUser.department}.`
    );
  };

  const handleUpdateUser = (id: string, updated: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updated } : u));
    const target = users.find(u => u.id === id);
    if (!target) return;

    if (isCloudMode) {
      const nextUser = { ...target, ...updated };
      setDoc(doc(db, "users", id), nextUser).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${id}`));
    }

    recordLog(
      "Update Staff Profile",
      "User",
      id,
      target.name,
      `Successfully adjusted personnel authorization profiles or status indicators.`
    );
  };

  const handleDeleteUser = (id: string) => {
    const target = users.find(u => u.id === id);
    if (!target) return;

    setUsers(prev => prev.filter(u => u.id !== id));
    if (isCloudMode) {
      deleteDoc(doc(db, "users", id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `users/${id}`));
    }
    recordLog(
      "Remove Staff Profile",
      "User",
      id,
      target.name,
      `Completely removed personnel record from the main roster.`
    );
  };

  // 4. CAMPUS COORDINATES PLACEMENT ACTIONS
  const handleAddLocation = (payload: Omit<Location, "id">) => {
    const generatedId = `LOC-${Math.floor(100 + Math.random() * 900)}`;
    const fullLocation: Location = { ...payload, id: generatedId };

    setLocations(prev => [...prev, fullLocation]);
    if (isCloudMode) {
      setDoc(doc(db, "locations", generatedId), fullLocation).catch(e => handleFirestoreError(e, OperationType.CREATE, `locations/${generatedId}`));
    }
    recordLog(
      "Register Core Location",
      "Location",
      generatedId,
      fullLocation.room,
      `Wrote physical campus room coordinates (${fullLocation.room}) into the system database.`
    );
  };

  const handleDeleteLocation = (id: string) => {
    const target = locations.find(l => l.id === id);
    if (!target) return;

    setLocations(prev => prev.filter(l => l.id !== id));
    if (isCloudMode) {
      deleteDoc(doc(db, "locations", id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `locations/${id}`));
    }
    recordLog(
      "Remove Placement Room",
      "Location",
      id,
      target.room,
      `Removed room space record from building coordinates.`
    );
  };

  // 5. LICENSE SEATS PARAMETERS ACTIONS
  const handleAddLicense = (payload: Omit<License, "id">) => {
    const generatedId = `LIC-${Math.floor(100 + Math.random() * 900)}`;
    const fullLicense: License = { ...payload, id: generatedId };

    setLicenses(prev => [...prev, fullLicense]);
    if (isCloudMode) {
      setDoc(doc(db, "licenses", generatedId), fullLicense).catch(e => handleFirestoreError(e, OperationType.CREATE, `licenses/${generatedId}`));
    }
    recordLog(
      "Log License Subscription",
      "License",
      generatedId,
      fullLicense.name,
      `Cataloged commercial license seat codes supplied by vendor: ${fullLicense.vendor}.`
    );
  };

  const handleUpdateLicense = (id: string, updated: Partial<License>) => {
    setLicenses(prev => prev.map(l => l.id === id ? { ...l, ...updated } : l));
    if (isCloudMode) {
      const target = licenses.find(l => l.id === id);
      if (target) {
        const nextLicense = { ...target, ...updated };
        setDoc(doc(db, "licenses", id), nextLicense).catch(e => handleFirestoreError(e, OperationType.UPDATE, `licenses/${id}`));
      }
    }
  };

  const handleDeleteLicense = (id: string) => {
    const target = licenses.find(l => l.id === id);
    if (!target) return;

    setLicenses(prev => prev.filter(l => l.id !== id));
    if (isCloudMode) {
      deleteDoc(doc(db, "licenses", id)).catch(e => handleFirestoreError(e, OperationType.DELETE, `licenses/${id}`));
    }
    recordLog(
      "Revoke Software License",
      "License",
      id,
      target.name,
      `Revoked commercial licensing parameters for ${target.name}.`
    );
  };

  // 6. AD-HOC TRANSACTIONS RESET
  const handleClearAuditLogs = () => {
    const clearedLog: AuditLog = {
      id: "LOG-CLR",
      timestamp: new Date().toISOString(),
      userEmail: currentUser.email,
      action: "Clear History Log",
      targetType: "Auth",
      targetId: currentUser.id,
      targetName: "System Database Logs",
      details: "Database log records wiped by Administrator account authority."
    };
    setLogs([clearedLog]);
  };

  // 7. MASS BACKUP / OVERRIDE RESTORATION
  const handleImportFullState = (payload: { assets?: Asset[]; users?: User[]; locations?: Location[] }) => {
    if (payload.assets) setAssets(payload.assets);
    if (payload.users) setUsers(payload.users);
    if (payload.locations) setLocations(payload.locations);

    recordLog(
      "Database Backup Restoration",
      "Auth",
      currentUser.id,
      "Full Database overrides",
      "Loaded formatted system values override to local computer states."
    );
  };

  const handleResetToFactoryMock = () => {
    localStorage.removeItem("assetflow_assets_v2");
    localStorage.removeItem("assetflow_users_v2");
    localStorage.removeItem("assetflow_locations_v2");
    localStorage.removeItem("assetflow_licenses_v2");
    localStorage.removeItem("assetflow_logs_v2");
    localStorage.removeItem("assetflow_notifications_v2");

    setAssets(mockAssets);
    setUsers(mockUsers);
    setLocations(mockLocations);
    setLicenses(mockLicenses);
    setLogs(mockLogs);
    setNotifications(mockNotifications);
    setCurrentUserId("USR-001");
    setActiveTab("dashboard");
  };

  // Mark all alerts as read helper
  const handleMarkAllAlertsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Counts of unread notifications
  const unreadAlertCount = notifications.filter(n => !n.isRead).length;

  if (!(isAuthenticated || isCloudMode)) {
    return (
      <LoginScreen
        onLoginLocal={handleLoginLocal}
        onLoginGoogle={handleLoginGoogle}
        allUsers={users}
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        setTheme={setTheme}
        googleLoading={googleLoading}
      />
    );
  }

  return (
    <div className="w-[1240px] max-w-full mx-auto h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans antialiased overflow-hidden select-none transition-colors duration-250">
      
      {/* Dynamic Left Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onSwitchUser={setCurrentUserId}
        allUsers={users}
        notificationCount={unreadAlertCount}
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        setTheme={setTheme}
        onLogout={handleLogout}
        t={t}
      />

      {/* Main Container viewport wrapper */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-100/40 dark:bg-slate-900/30">
        
        {/* Global Action Header Block */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 shrink-0 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <h3 className="font-sans font-bold text-slate-900 dark:text-white capitalize text-sm">
              {activeTab === "dashboard" ? t.tabDashboard :
               activeTab === "assets" ? t.tabAssets :
               activeTab === "users" ? t.tabUsers :
               activeTab === "locations" ? t.tabLocations :
               activeTab === "licenses" ? t.tabLicenses :
               activeTab === "audit" ? t.tabAudit :
               activeTab === "reports" ? t.tabReports :
               activeTab === "import-export" ? t.tabImportExport :
               activeTab} {t.workspaceTitle}
            </h3>
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{t.statusLive}</span>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Interactive Warnings alerts bell panel */}
            <div className="relative">
              <button 
                id="header-notification-bell"
                onClick={() => setShowNotificationPanel(!showNotificationPanel)}
                className={`p-2 rounded-lg border text-slate-500 hover:text-slate-850 bg-white transition-colors relative cursor-pointer ${
                  unreadAlertCount > 0 ? "border-rose-250 bg-rose-50/20" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-bounce"></span>
                )}
              </button>

              {/* Notification Overlay panel screen */}
              {showNotificationPanel && (
                <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 space-y-3 z-30 animate-fade-in text-xs max-h-[440px] overflow-y-auto">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800">Alerts Broadcast Notification ({unreadAlertCount})</span>
                    {unreadAlertCount > 0 && (
                      <button 
                        onClick={handleMarkAllAlertsRead}
                        className="text-[10px] text-indigo-600 hover:underline font-semibold cursor-pointer"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-center py-6 text-slate-400 italic">Nothing to report. System is healthy!</p>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-2.5 rounded-xl border text-[11px] leading-relaxed relative ${
                            n.severity === "critical" 
                              ? "bg-rose-50 border-rose-100 text-rose-900" 
                              : n.severity === "warning"
                              ? "bg-amber-50 border-amber-100 text-amber-900"
                              : "bg-blue-50 border-blue-100 text-blue-900"
                          } ${n.isRead ? "opacity-60" : ""}`}
                        >
                          <div className="flex items-center gap-1.5 font-bold mb-1">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                            <span>{n.title}</span>
                          </div>
                          <p className="text-[10px]">{n.description}</p>
                          <span className="text-[9px] font-mono block mt-1.5 opacity-60">Timestamp: {new Date(n.date).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <button 
                    onClick={() => setShowNotificationPanel(false)}
                    className="w-full py-1.5 bg-slate-900 text-white rounded-lg text-[11px] font-semibold cursor-pointer text-center"
                  >
                    Close panel
                  </button>
                </div>
              )}
            </div>

            {/* Quick system reset info anchor */}
            <div className="flex items-center gap-2 font-sans">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold hidden md:inline">{t.loggedLabel}:</span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">{currentUser.name}</span>
            </div>

          </div>
        </header>

        {/* Content Viewports with Scroll Controls */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50/50 dark:bg-slate-950">
          {activeTab === "dashboard" && (
            <DashboardTab
              assets={assets}
              users={users}
              locations={locations}
              licenses={licenses}
              recentLogs={logs}
              setActiveTab={setActiveTab}
              onQuickCheckout={() => setActiveTab("assets")}
              onAddAsset={() => setActiveTab("assets")}
              language={language}
              t={t}
            />
          )}

          {activeTab === "assets" && (
            <AssetsTab
              assets={assets}
              users={users}
              locations={locations}
              onAddAsset={handleAddAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
              onCheckout={handleCheckoutAsset}
              onReturn={handleReturnAsset}
              currentUser={currentUser}
              language={language}
              t={t}
            />
          )}

          {activeTab === "users" && (
            <UsersTab
              users={users}
              assets={assets}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              currentUser={currentUser}
              language={language}
              t={t}
            />
          )}

          {activeTab === "locations" && (
            <LocationsTab
              locations={locations}
              assets={assets}
              onAddLocation={handleAddLocation}
              onDeleteLocation={handleDeleteLocation}
              currentUser={currentUser}
              language={language}
              t={t}
            />
          )}

          {activeTab === "licenses" && (
            <LicensesTab
              licenses={licenses}
              assets={assets}
              onAddLicense={handleAddLicense}
              onUpdateLicense={handleUpdateLicense}
              onDeleteLicense={handleDeleteLicense}
              currentUser={currentUser}
              language={language}
              t={t}
            />
          )}

          {activeTab === "audit" && (
            <AuditLogsTab
              logs={logs}
              onClearLogs={handleClearAuditLogs}
              currentUser={currentUser}
            />
          )}

          {activeTab === "reports" && (
            <ReportsTab
              assets={assets}
              users={users}
              locations={locations}
              licenses={licenses}
              currentUser={currentUser}
              t={t}
              language={language}
            />
          )}

          {activeTab === "import-export" && (
            <ImportExportTab
              assets={assets}
              users={users}
              locations={locations}
              onImportFullState={handleImportFullState}
              onResetToFactoryMock={handleResetToFactoryMock}
            />
          )}

          {activeTab === "firebase" && (
            <FirebaseTab
              assets={assets}
              users={users}
              locations={locations}
              licenses={licenses}
              logs={logs}
              notifications={notifications}
              isCloudMode={isCloudMode}
              setIsCloudMode={setIsCloudMode}
              language={language}
              t={t}
              onRefreshFromCloud={handleRefreshFromCloud}
              localCount={{
                assets: assets.length,
                users: users.length,
                locations: locations.length,
                licenses: licenses.length,
                logs: logs.length,
                notifications: notifications.length
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
