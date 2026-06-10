/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Laptop, 
  MapPin, 
  Construction, 
  Layers, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  FileCheck2
} from "lucide-react";
import { Asset, User, Location, License, AuditLog } from "../types";
import { Language } from "../utils/translations";

interface DashboardTabProps {
  assets: Asset[];
  users: User[];
  locations: Location[];
  licenses: License[];
  recentLogs: AuditLog[];
  setActiveTab: (tab: string) => void;
  onQuickCheckout: () => void;
  onAddAsset: () => void;
  language: Language;
  t: any;
}

export default function DashboardTab({
  assets,
  users,
  locations,
  licenses,
  recentLogs,
  setActiveTab,
  onQuickCheckout,
  onAddAsset,
  language,
  t
}: DashboardTabProps) {
  
  // Calculate analytics
  const totalAssets = assets.length;
  const inUseCount = assets.filter(a => a.status === "Checked_Out").length;
  const maintenanceCount = assets.filter(a => a.status === "In_Maintenance").length;
  const retiredCount = assets.filter(a => a.status === "Retired").length;
  const locationsCount = locations.length;
  
  // Total Purchase Value
  const totalEquity = assets.reduce((sum, current) => sum + (current.purchasePrice || 0), 0);
  
  // Group assets by category for visual graph representation
  const categoryCountMap: Record<string, number> = {};
  assets.forEach(a => {
    categoryCountMap[a.category] = (categoryCountMap[a.category] || 0) + 1;
  });
  
  const categoryStats = Object.entries(categoryCountMap).map(([name, count]) => ({
    name,
    count,
    percentage: totalAssets > 0 ? Math.round((count / totalAssets) * 100) : 0
  })).sort((a, b) => b.count - a.count);

  // Status distributions
  const statuses: { label: string; count: number; color: string; bg: string }[] = [
    { label: language === "th" ? "ว่างใช้งานได้ (Available)" : "Available", count: assets.filter(a => a.status === "Available").length, color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100" },
    { label: language === "th" ? "ถูกเบิกยืมใช้งาน (Checked Out)" : "Checked Out", count: inUseCount, color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/30 border-blue-100" },
    { label: language === "th" ? "อยู่ระหว่างบำรุงรักษา (Maintenance)" : "In Maintenance", count: maintenanceCount, color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-100" },
    { label: language === "th" ? "ปลดประจำการถาวร (Retired)" : "Retired / Decommissioned", count: retiredCount, color: "text-slate-650 dark:text-slate-400", bg: "bg-slate-50 dark:bg-slate-900 border-slate-200" }
  ];

  // Warnings / Expiring assets
  const expiringLicenses = licenses.filter(lic => lic.status === "Warning" || lic.status === "Expired");
  
  // Active maintenance items
  const maintenanceAssets = assets.filter(a => a.status === "In_Maintenance");

  return (
    <div id="dashboard-tab-root" className="space-y-6">
      {/* Welcome Hero Panel */}
      <div id="dashboard-hero" className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 md:p-8 rounded-2xl text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/20 rounded-full border border-indigo-500/30">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping"></span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-200 font-medium select-none">Enterprise Suite v1.1</span>
          </div>
          <h2 className="font-sans text-2xl md:text-3xl font-extrabold tracking-tight">
            {t.dbTitle || (language === "th" ? "ภาพรวมอุปกรณ์และงบประมาณสะสม" : "Executive Assets Overview")}
          </h2>
          <p className="text-sm text-slate-300 max-w-xl font-normal leading-relaxed">
            {t.dbSub || (language === "th" ? "สรุปภาพรวมทะเบียนสินทรัพย์อุปกรณ์ฮาร์ดแวร์ การจัดการพื้นที่และใบอนุญาตซอฟต์แวร์ของสถาบัน" : "Real-time status of physical devices, software licenses, operational branches, and active allocations.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            id="dash-quick-checkout-btn"
            onClick={onQuickCheckout}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-900 rounded-xl font-sans text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            {language === "th" ? "นำทางไปเบิกยืม" : "Quick Check-Out"}
          </button>
          <button
            id="dash-add-asset-btn"
            onClick={onAddAsset}
            className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-sans text-xs font-semibold hover:bg-indigo-550 transition-all shadow-sm cursor-pointer border border-indigo-500"
          >
            {language === "th" ? t.assetAddBtn || "+ ลงทะเบียนเพิ่มเครื่อง" : "+ Register Asset"}
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div id="stats-counters-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-450 uppercase tracking-wider">
              {language === "th" ? "ทะเบียนอุปกรณ์สะสม" : "Total Inventory"}
            </p>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalAssets}</span>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">{language === "th" ? "เครื่อง" : "devices"}</span>
          </div>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2.5 flex items-center gap-1 font-medium bg-indigo-50/50 dark:bg-indigo-950/20 py-1 px-2 rounded-lg w-max select-none">
            <TrendingUp className="w-3.5 h-3.5" />
            {language === "th" ? `มูลค่าสะสม ฿${totalEquity.toLocaleString()}` : `฿${totalEquity.toLocaleString()} worth of equity`}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-455 uppercase tracking-wider">
              {language === "th" ? "อุปกรณ์ติดยืมใช้งาน" : "Active Assignments"}
            </p>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
              <Laptop className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{inUseCount}</span>
            <span className="text-xs font-mono text-slate-500">
              / {totalAssets} ({totalAssets > 0 ? Math.round((inUseCount / totalAssets) * 100) : 0}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3.5 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${totalAssets > 0 ? (inUseCount / totalAssets) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-455 uppercase tracking-wider">
              {language === "th" ? "อยู่ระหว่างซ่อมบำรุง" : "In Maintenance"}
            </p>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-450 rounded-xl">
              <Construction className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">{maintenanceCount}</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">{language === "th" ? "อยู่ระหว่างแก้ไข" : "awaiting action"}</span>
          </div>
          <p className="text-xs text-amber-750 dark:text-amber-400 mt-2.5 font-medium flex items-center gap-1 bg-amber-50 dark:bg-amber-950/10 py-0.5 px-1.5 rounded-md w-max">
            {maintenanceCount > 0 ? (
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            ) : null}
            {maintenanceCount > 0 
              ? (language === "th" ? "ต้องอาศัยช่างไอทีดูแล" : "Requires technician attention") 
              : (language === "th" ? "เครื่องพร้อมใช้สมบูรณ์" : "All equipment healthy")}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-455 uppercase tracking-wider">
              {language === "th" ? "จุดจัดวางพิกัดตึก" : "Covered Locations"}
            </p>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{locationsCount}</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">{language === "th" ? "ห้อง/สาขา" : "spaces"}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 font-medium">
            {language === "th" ? "กระจายดูแลตึกและคลังวิทยาลัย" : "Across multiple campus buildings"}
          </p>
        </div>
      </div>

      {/* Main Graphs / Categorization Layout */}
      <div id="dashboard-graphics-row" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category breakdown bar visualizer */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm">
                {language === "th" ? "สัดส่วนแยกตามประเภทอุปกรณ์คลัง" : "Asset Breakdown by Category"}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                {language === "th" ? "ผลบันทึกจำนวนฮาร์ดแวร์ไอทีสะสมเชิงหน่วยแยกประเภท" : "Distribution of items registered in the database"}
              </p>
            </div>
            <button 
              onClick={() => setActiveTab("assets")}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
            >
              {language === "th" ? "ดูห้องทะเบียน" : "System Registry"} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          
          <div className="mt-6 space-y-4">
            {categoryStats.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">No assets available to chart. Fill in custom inventory items.</div>
            ) : (
              categoryStats.map((cat, idx) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" style={{ opacity: 1 - idx * 0.12 }}></span>
                      {cat.name}
                    </span>
                    <span className="text-slate-900 dark:text-white font-mono font-bold">
                      {cat.count} <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">({cat.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-300" 
                      style={{ 
                          width: `${cat.percentage}%`,
                          opacity: 1 - idx * 0.12
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Status Breakdown Panel */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-sans font-extrabold text-slate-900 dark:text-white text-sm pb-4 border-b border-slate-100 dark:border-slate-800">
              {language === "th" ? "สัดส่วนแบ่งตามสถานะเบิกยืม" : "Operational Breakdown"}
            </h3>
            <div className="mt-5 space-y-3">
              {statuses.map(st => (
                <div key={st.label} className={`p-3 border dark:border-slate-800 rounded-xl flex items-center justify-between ${st.bg}`}>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{st.label}</span>
                  <span className={`text-sm font-bold font-mono ${st.color}`}>{st.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 select-none">
              <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>
                {language === "th" ? "เปิดใช้งานซิงโครไนซ์สถานะคลังแบบเรียลไทม์" : "Auto-refreshing with client state details"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Warnings / Alert Streams Workspace */}
      <div id="alerts-and-logs-row" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Maintenance / Warnings Checkpoints */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400 border-b border-slate-100 dark:border-slate-800 pb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white">
              {language === "th" ? "การเตือนภัยและประกันใกล้หมดอายุ" : "Warnings & Expiring Assets"}
            </h3>
          </div>
          
          <div className="space-y-3 overflow-y-auto max-h-[280px] pr-1">
            {expiringLicenses.length === 0 && maintenanceAssets.length === 0 ? (
              <div className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                {language === "th" ? "ไม่มีรายการใบเตือนซอฟต์แวร์หรือใบประกันเครื่องปกติปกป้องครบถ้วน!" : "No active asset flags or expired licenses. Everything looks healthy!"}
              </div>
            ) : (
              <>
                {expiringLicenses.map(lic => (
                  <div key={lic.id} className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl flex gap-3">
                    <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-rose-950 dark:text-rose-300">
                        {language === "th" ? "แจ้งลิขสิทธิ์สัญญาหมดระยะ" : `License ${lic.status === "Expired" ? "Expired" : "Expiring Alert"}`}
                      </p>
                      <p className="text-xs text-rose-800 dark:text-rose-400 italic font-semibold">{lic.name}</p>
                      <p className="text-[10px] text-rose-600 dark:text-rose-500 mt-1 font-mono">
                        {language === "th" ? `วันหมดสัญญา: ${lic.expiryDate} (ผู้บริการ: ${lic.vendor})` : `Expiry Date: ${lic.expiryDate} (Vendor: ${lic.vendor})`}
                      </p>
                    </div>
                  </div>
                ))}
                
                {maintenanceAssets.map(ast => (
                  <div key={ast.id} className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl flex gap-3">
                    <Construction className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-950 dark:text-amber-300">
                        {language === "th" ? "อุปกรณ์อยู่ระหว่างการซ่อม" : "Device Under Maintenance"}
                      </p>
                      <p className="text-xs text-amber-800 dark:text-amber-400 font-semibold">{ast.brand} {ast.name}</p>
                      <p className="text-[10px] text-amber-600 dark:text-amber-500 mt-1 font-mono">
                        Serial: {ast.serialNumber} • {language === "th" ? `อาการ: ${ast.notes || "ไม่ระบุสาเหตุเพิ่มเติม"}` : `Note: ${ast.notes || "No diagnosis details provided"}`}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Fast audit trail dashboard visual */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
                {language === "th" ? "ประวัติการทำรายการล่าสุดในระบบ" : "Recent Operations Trails"}
              </h3>
              <button 
                onClick={() => setActiveTab("audit")}
                className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline cursor-pointer"
              >
                {language === "th" ? "รายงานทั้งหมด" : "Log Archive"}
              </button>
            </div>
            
            <div className="mt-4 space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
              {recentLogs.slice(0, 4).map(log => (
                <div key={log.id} className="flex gap-3 text-xs items-start">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 dark:bg-indigo-600 mt-1.5 shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-350 truncate">{log.action}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-450 truncate text-[11px] mt-0.5">{log.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <button
            onClick={() => setActiveTab("audit")}
            className="mt-6 w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            {language === "th" ? "จัดพิมพ์รายงานประวัติกิจกรรมของระบบ" : "Print System Log Report"}
          </button>
        </div>
      </div>
    </div>
  );
}
