/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  LayoutDashboard, 
  Laptop, 
  Users, 
  MapPin, 
  FileKey, 
  History, 
  FileDown, 
  Sparkles,
  ChevronRight,
  Sliders,
  Sun,
  Moon,
  Monitor,
  Globe,
  Cloud,
  LogOut
} from "lucide-react";
import { User, UserRole } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onSwitchUser: (userId: string) => void;
  allUsers: User[];
  notificationCount: number;
  language: "en" | "th";
  setLanguage: (lang: "en" | "th") => void;
  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;
  onLogout: () => void;
  t: any;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  currentUser,
  onSwitchUser,
  allUsers,
  notificationCount,
  language,
  setLanguage,
  theme,
  setTheme,
  onLogout,
  t
}: SidebarProps) {
  
  const menuItems = [
    { id: "dashboard", label: t.tabDashboard, icon: LayoutDashboard },
    { id: "assets", label: t.tabAssets, icon: Laptop },
    { id: "users", label: t.tabUsers, icon: Users },
    { id: "locations", label: t.tabLocations, icon: MapPin },
    { id: "licenses", label: t.tabLicenses, icon: FileKey },
    { id: "audit", label: t.tabAudit, icon: History },
    { id: "reports", label: t.tabReports, icon: FileDown },
    { id: "import-export", label: t.tabImportExport, icon: FileDown },
    { id: "firebase", label: t.firebaseTitle, icon: Cloud }
  ];

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case "administrator":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900";
      case "it_staff":
        return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900";
      default:
        return "bg-slate-50 text-slate-650 border-slate-200 dark:bg-slate-800 dark:text-slate-350 dark:border-slate-700";
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case "administrator": return t.adminDev;
      case "it_staff": return t.itSupport;
      default: return t.generalStaff;
    }
  };

  return (
    <aside 
      id="sidebar-container" 
      className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 h-screen select-none transition-colors duration-200"
    >
      {/* Brand Header */}
      <div id="sidebar-logo-header" className="p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4.5 h-4.5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-sans font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-1">
              {t.brandName} 
              <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-150 dark:border-indigo-800 text-indigo-700 dark:text-indigo-350 px-1 rounded-sm leading-none font-bold">
                MVP
              </span>
            </h1>
            <p className="font-mono text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5 leading-none">
              {t.brandSub}
            </p>
          </div>
        </div>
      </div>

      {/* Language Selector */}
      <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-400 mb-1.5 uppercase font-mono tracking-wider">
          <span className="flex items-center gap-1">
            <Globe className="w-3 h-3 text-indigo-500" /> Language / ภาษา
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            id="lang-en-btn"
            onClick={() => setLanguage("en")}
            className={`px-2 py-1 text-[10px] rounded-md font-sans font-bold cursor-pointer transition-all ${
              language === "en"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            🇬🇧 EN
          </button>
          <button
            id="lang-th-btn"
            onClick={() => setLanguage("th")}
            className={`px-2 py-1 text-[10px] rounded-md font-sans font-bold cursor-pointer transition-all ${
              language === "th"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            🇹🇭 ไทย
          </button>
        </div>
      </div>

      {/* Theme Strategy Selector */}
      <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 dark:text-slate-500 mb-1.5 uppercase font-mono tracking-wider">
          <span>{t.themeLabel}</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <button
            title={t.themeLight}
            onClick={() => setTheme("light")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              theme === "light"
                ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 ring-1 ring-amber-450"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            title={t.themeDark}
            onClick={() => setTheme("dark")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              theme === "dark"
                ? "bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-350 ring-1 ring-indigo-400"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
          <button
            title={t.themeSystem}
            onClick={() => setTheme("system")}
            className={`p-1.5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              theme === "system"
                ? "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 ring-1 ring-slate-400"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <nav id="sidebar-nav" className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        <div className="px-3 py-1 text-[9px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest block">
          {t.workspaceTitle}
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-btn-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center justify-between w-full px-3 py-2 rounded-lg font-sans text-xs font-semibold transition-all duration-150 cursor-pointer ${
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900"
                  : "text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600" : "text-slate-400 dark:text-slate-500"}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.id === "audit" && notificationCount > 0 && (
                <span className="flex items-center justify-center min-w-4.5 h-4.5 px-1 text-[9px] font-bold text-white bg-rose-500 rounded-full animate-pulse leading-none">
                  {notificationCount}
                </span>
              )}
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Simulated Actor Switching Widget */}
      <div id="sidebar-actor-widget" className="p-3.5 mx-3.5 my-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1 font-bold">
            <Sliders className="w-3 h-3 text-slate-400 dark:text-slate-500" /> {t.quickSwitcher}
          </span>
        </div>
        <select
          id="role-quick-switcher"
          value={currentUser.id}
          onChange={(e) => onSwitchUser(e.target.value)}
          className="w-full text-[11px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-1.5 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 transition-colors shadow-2xs font-semibold"
        >
          {allUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({getRoleLabel(u.role)})
            </option>
          ))}
        </select>
      </div>

      {/* Current User Card */}
      <div id="sidebar-footer-profile" className="p-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0">
        <div className="flex items-center justify-between gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              id="current-user-avatar"
              src={currentUser.avatar}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-500/10 shrink-0"
            />
            <div className="overflow-hidden">
              <p id="current-user-name" className="font-sans text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">{currentUser.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span id="current-user-role" className={`text-[8px] px-1 rounded-xs font-mono border font-medium ${getRoleBadgeColor(currentUser.role)}`}>
                  {getRoleLabel(currentUser.role)}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer shrink-0"
            title={language === "th" ? "ออกจากระบบ" : "Sign Out"}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
