/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  FileSpreadsheet, 
  Printer, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Bookmark, 
  LineChart, 
  DollarSign,
  TrendingDown,
  Calendar,
  CheckCircle,
  Copy,
  Sliders,
  Award,
  Filter,
  Trash2,
  X,
  Plus,
  BookOpen
} from "lucide-react";
import { Asset, User, Location, License } from "../types";

interface ReportsTabProps {
  assets: Asset[];
  users: User[];
  locations: Location[];
  licenses: License[];
  currentUser: User;
  t: any;
  language: "en" | "th";
}

interface SavedReport {
  id: string;
  title: string;
  timestamp: string;
  totalAssets: number;
  totalValue: number;
  filterApplied: string;
  reportText: string;
}

export default function ReportsTab({
  assets,
  users,
  locations,
  licenses,
  currentUser,
  t,
  language
}: ReportsTabProps) {
  
  const [copiedReport, setCopiedReport] = useState(false);
  const [reportType, setReportType] = useState<"procurement" | "depreciation" | "allocations">("procurement");
  
  // Advanced Filter state variables
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterMinPrice, setFilterMinPrice] = useState<number | "">("");
  const [filterMaxPrice, setFilterMaxPrice] = useState<number | "">("");

  // Saved reports list state loaded from client localStorage
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  
  useEffect(() => {
    const cached = localStorage.getItem("assetflow_saved_reports_v2");
    if (cached) {
      try {
        setSavedReports(JSON.parse(cached));
      } catch (err) {
        console.error("Failed to parse saved reports", err);
      }
    }
  }, []);

  const saveReportsToStorage = (updated: SavedReport[]) => {
    setSavedReports(updated);
    localStorage.setItem("assetflow_saved_reports_v2", JSON.stringify(updated));
  };

  // Perform filtering on original assets
  const filteredAssets = assets.filter(a => {
    if (filterCategory && a.category !== filterCategory) return false;
    if (filterStatus && a.status !== filterStatus) return false;
    if (filterMinPrice !== "" && a.purchasePrice < Number(filterMinPrice)) return false;
    if (filterMaxPrice !== "" && a.purchasePrice > Number(filterMaxPrice)) return false;
    return true;
  });

  // Calculate high-level metrics on the filtered list
  const totalAssets = filteredAssets.length;
  const totalValue = filteredAssets.reduce((sum, curr) => sum + (curr.purchasePrice || 0), 0);
  const averageCost = totalAssets > 0 ? Math.round(totalValue / totalAssets) : 0;
  
  // Highlighted high-value elements inside filtered subset (over 45,000 THB)
  const highValueAssets = filteredAssets.filter(a => a.purchasePrice >= 45000);

  // Categories list & status list for filters
  const uniqueCategories = Array.from(new Set(assets.map(a => a.category)));
  const uniqueStatuses = ["Available", "Checked_Out", "Maintenance", "Retired", "Lost"] as const;

  // Group assets for display segments
  const categorySummary = Array.from(new Set(filteredAssets.map(a => a.category))).map(cat => {
    const items = filteredAssets.filter(a => a.category === cat);
    const cost = items.reduce((sum, curr) => sum + (curr.purchasePrice || 0), 0);
    return {
      name: cat,
      count: items.length,
      totalCost: cost,
      avgCost: items.length > 0 ? Math.round(cost / items.length) : 0
    };
  }).sort((a, b) => b.totalCost - a.totalCost);

  // Calculate general depreciation indicator: 20% annual flat write-down
  const getDepreciatedValue = (originalPrice: number, purchaseDate: string) => {
    const yearsDiff = (new Date("2026-06-10").getTime() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
    const depreciationFactor = Math.min(1, Math.max(0, yearsDiff * 0.20));
    return Math.round(originalPrice * (1 - depreciationFactor));
  };

  const calculatedDepValue = filteredAssets.reduce(
    (sum, curr) => sum + getDepreciatedValue(curr.purchasePrice || 0, curr.purchaseDate), 
    0
  );

  const outOfWarrantyCount = filteredAssets.filter(
    a => new Date(a.warrantyExpiry).getTime() < new Date("2026-06-10").getTime()
  ).length;

  const getLocalizedStatus = (status: string) => {
    switch (status.toLowerCase()) {
      case "available": return t.statusAvailable;
      case "checked_out": return t.statusCheckedOut;
      case "maintenance": return t.statusMaintenance;
      case "retired": return t.statusRetired;
      case "lost": return t.statusLost;
      default: return status;
    }
  };

  // Compile active report overview as transcript text
  const getFullPrintReportText = (targetList: Asset[]) => {
    const genDate = new Date().toLocaleString(language === "th" ? "th-TH" : "en-US");
    const subTotal = targetList.reduce((sum, curr) => sum + (curr.purchasePrice || 0), 0);
    const subDep = targetList.reduce((sum, curr) => sum + getDepreciatedValue(curr.purchasePrice || 0, curr.purchaseDate), 0);

    let txt = `=======================================================\n`;
    txt += `       ${t.repDocumentHeaderTitle.toUpperCase()}\n`;
    txt += `       ${t.repDocumentHeaderSub.toUpperCase()}\n`;
    txt += `=======================================================\n`;
    txt += `${language === "th" ? "วันที่จัดทำรายงาน" : "Report Time"}  : ${genDate}\n`;
    txt += `${language === "th" ? "ผู้ดำเนินการ" : "Compiled by"}  : ${currentUser.name} (${currentUser.email})\n`;
    txt += `${language === "th" ? "ฝ่ายงานสังกัด" : "Department"}   : ${currentUser.department}\n`;
    txt += `${language === "th" ? "ระดับสิทธิ์ระบบ" : "Roster Role"}  : ${currentUser.role.toUpperCase()}\n`;
    txt += `-------------------------------------------------------\n\n`;
    txt += `1. ${t.kpiGrossValue.toUpperCase()}\n`;
    txt += `   * ${language === "th" ? "จำนวนรายการอุปกรณ์" : "Equipment Unit Count"} : ${targetList.length} units\n`;
    txt += `   * ${t.kpiGrossValue} : ฿${subTotal.toLocaleString()} THB\n`;
    txt += `   * ${language === "th" ? "ค่าเฉลี่ยตัวเครื่อง" : "Average Unit Price"}    : ฿${(targetList.length > 0 ? Math.round(subTotal / targetList.length) : 0).toLocaleString()} THB\n`;
    txt += `   * ${t.dbReportSummaryCard} : ฿${subDep.toLocaleString()} THB\n`;
    txt += `   * ${language === "th" ? "อุปกรณ์นอกระยะประกัน" : "Out-of-Warranty Units"} : ${targetList.filter(a => new Date(a.warrantyExpiry).getTime() < new Date("2026-06-10").getTime()).length} units\n\n`;
    
    txt += `2. ${t.repSectionValTitle.toUpperCase()}\n`;
    categorySummary.forEach(c => {
      txt += `   * ${c.name.padEnd(16)} : ${c.count.toString().padStart(3)} units | Total Value: ฿${c.totalCost.toLocaleString().padStart(9)} THB (Avg: ฿${c.avgCost.toLocaleString()} THB)\n`;
    });
    
    txt += `\n3. ${language === "th" ? "ข้อมูลรายการสิ่งของไอที" : "DETAILED HARDWARE SPECIFICATION LEDGER"}\n`;
    targetList.forEach((ast, idx) => {
      txt += `   [${(idx + 1).toString().padStart(2)}] ${ast.brand} ${ast.name} | S/N: ${ast.serialNumber} | Value: ฿${ast.purchasePrice.toLocaleString()} | Status: ${getLocalizedStatus(ast.status)}\n`;
    });

    txt += `\n=======================================================\n`;
    txt += `                   BU INVENTORY DEPOT SERVICE\n`;
    return txt;
  };

  const copyTranscript = () => {
    navigator.clipboard.writeText(getFullPrintReportText(filteredAssets));
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleSaveReport = () => {
    // Generate filters text tags
    const filterParts = [];
    if (filterCategory) filterParts.push(`${t.colCategory}: ${filterCategory}`);
    if (filterStatus) filterParts.push(`${t.colStatus}: ${getLocalizedStatus(filterStatus)}`);
    if (filterMinPrice !== "" || filterMaxPrice !== "") {
      filterParts.push(`Price: ${filterMinPrice || 0}-${filterMaxPrice || "∞"}`);
    }
    const combinedFilters = filterParts.join(", ") || t.all;

    const ts = new Date().toISOString();
    const formattedDate = new Date().toLocaleString(language === "th" ? "th-TH" : "en-US", {
      hour12: false,
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const newSnapshot: SavedReport = {
      id: `REP-${Date.now()}`,
      title: language === "th" 
        ? `แบบร่างคลังสะสม - ${formattedDate}` 
        : `IT Assets Snapshot - ${formattedDate}`,
      timestamp: ts,
      totalAssets: totalAssets,
      totalValue: totalValue,
      filterApplied: combinedFilters,
      reportText: getFullPrintReportText(filteredAssets)
    };

    const next = [newSnapshot, ...savedReports];
    saveReportsToStorage(next);
    
    setSuccessToast(t.repSaveSuccess);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleDeleteReport = (id: string) => {
    if (confirm(t.repConfirmDeleteReport)) {
      const next = savedReports.filter(r => r.id !== id);
      saveReportsToStorage(next);
    }
  };

  const handleCopySaved = (report: SavedReport) => {
    navigator.clipboard.writeText(report.reportText);
    setSuccessToast(language === "th" ? "คัดลอกประวัติรายงานลงคลิปบอร์ดแล้ว!" : "Saved transcript copied!");
    setTimeout(() => setSuccessToast(null), 2500);
  };

  const handleClearFilters = () => {
    setFilterCategory("");
    setFilterStatus("");
    setFilterMinPrice("");
    setFilterMaxPrice("");
  };

  return (
    <div id="reports-tab-root" className="space-y-6">
      
      {/* State Notification Toast */}
      {successToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-indigo-650 text-white font-sans text-xs font-bold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-indigo-500 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-450 animate-pulse" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Tab Header widgets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-xl text-slate-800 dark:text-slate-100">{t.repTitle}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t.repSub}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={copyTranscript}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer shadow-xs flex items-center gap-1 transition-colors bg-white dark:bg-slate-900"
          >
            {copiedReport ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-500" /> {language === "th" ? "คัดลอกแล้ว!" : "Transcript Copied!"}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400 dark:text-slate-500" /> {t.repCopyBtn}
              </>
            )}
          </button>
          
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs flex items-center gap-1.5 transition-colors border border-indigo-550"
          >
            <Printer className="w-4 h-4" /> {t.repPrintBtn}
          </button>
        </div>
      </div>

      {/* Dynamic Ad-Hoc Filter Control Area (ตารางข้อมูลกรองคัดกรองจัดสัดส่วน) */}
      <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700/80 pb-2.5">
          <Filter className="w-4 h-4 text-indigo-500" />
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{t.repFilterSectionTitle}</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-400">{t.repFilterSectionSub}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Category Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.repFilterFieldCategory}</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
            >
              <option value="">{t.all} ({t.assetCategoryFilter})</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.repFilterFieldStatus}</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-505"
            >
              <option value="">{t.all} ({t.assetStatusFilter})</option>
              {uniqueStatuses.map(st => (
                <option key={st} value={st}>{getLocalizedStatus(st)}</option>
              ))}
            </select>
          </div>

          {/* Min Price Range */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.repFilterFieldMinPrice}</label>
            <input
              type="number"
              value={filterMinPrice}
              onChange={(e) => setFilterMinPrice(e.target.value !== "" ? Number(e.target.value) : "")}
              placeholder="Min THB"
              className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-505"
            />
          </div>

          {/* Max Price Range */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.repFilterFieldMaxPrice}</label>
            <input
              type="number"
              value={filterMaxPrice}
              onChange={(e) => setFilterMaxPrice(e.target.value !== "" ? Number(e.target.value) : "")}
              placeholder="Max THB"
              className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-505"
            />
          </div>
        </div>

        {/* Clear Filters CTA */}
        <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="flex gap-4 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {t.repCountFiltered}: <strong className="text-slate-800 dark:text-slate-200 font-mono">{filteredAssets.length}</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {t.repTotalValueFiltered}: <strong className="text-slate-800 dark:text-slate-200 font-mono">฿{totalValue.toLocaleString()}</strong>
            </span>
          </div>
          <button
            onClick={handleClearFilters}
            className="text-[11px] font-bold text-rose-600 dark:text-rose-450 hover:underline cursor-pointer flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> {t.repClearFilters}
          </button>
        </div>
      </div>

      {/* Calculations Summary Dashboard Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Total Book value card */}
        <div className="p-5 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-850 dark:to-slate-900 border border-indigo-100 dark:border-slate-700 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-indigo-750 dark:text-indigo-400 font-bold uppercase tracking-wider font-mono">{t.kpiGrossValue}</span>
            <DollarSign className="w-5 h-5 text-indigo-650" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-3 font-mono">฿{totalValue.toLocaleString()}</p>
          <p className="text-xs text-indigo-600 dark:text-indigo-350 mt-1.5 font-medium leading-relaxed">
            {t.kpiGrossValueSub}
          </p>
        </div>

        {/* Straight Line Depreciation Card */}
        <div className="p-5 bg-gradient-to-br from-emerald-50 to-white dark:from-slate-850 dark:to-slate-900 border border-emerald-100 dark:border-slate-700 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider font-mono">{t.dbReportSummaryCard}</span>
            <TrendingDown className="w-5 h-5 text-emerald-650" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-3 font-mono">฿{calculatedDepValue.toLocaleString()}</p>
          <p className="text-xs text-emerald-700 dark:text-emerald-350 mt-1.5 font-medium leading-relaxed">
            {t.dbReportSummaryCardSub}
          </p>
        </div>

        {/* Average unit price */}
        <div className="p-5 bg-gradient-to-br from-blue-50 to-white dark:from-slate-850 dark:to-slate-900 border border-blue-100 dark:border-slate-700 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wider font-mono">{t.averageCost || "Average price Unit"}</span>
            <Award className="w-5 h-5 text-blue-650" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-3 font-mono">฿{averageCost.toLocaleString()}</p>
          <p className="text-xs text-blue-650 dark:text-blue-350 mt-1.5 font-medium leading-relaxed">
            {t.assetTitle} ({filteredAssets.length} units listed)
          </p>
        </div>
      </div>

      {/* Interactive Data Table of Filtered Assets */}
      <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest tracking-wider mb-3 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-500" /> {t.repFilteredAssetTable}
        </h3>
        {filteredAssets.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            {t.assetNoAssets} <br />
            <span className="text-[11px] text-slate-500">{t.assetNoAssetsSub}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-100 dark:border-slate-700">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-2 border-r border-slate-100 dark:border-slate-700">{t.colBrandModel}</th>
                  <th className="p-2 border-r border-slate-100 dark:border-slate-700">{t.colCategory}</th>
                  <th className="p-2 border-r border-slate-100 dark:border-slate-700 text-center">{t.colStatus}</th>
                  <th className="p-2 border-r border-slate-100 dark:border-slate-700 text-right">{t.colPurchaseVal}</th>
                  <th className="p-2">{t.assetSerial}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700 font-sans">
                {filteredAssets.slice(0, 15).map(ast => (
                  <tr key={ast.id} className="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <td className="p-2 font-bold text-slate-800 dark:text-slate-250 border-r border-slate-100 dark:border-slate-700">{ast.brand} {ast.name}</td>
                    <td className="p-2 border-r border-slate-100 dark:border-slate-700 text-slate-650 dark:text-slate-400">{ast.category}</td>
                    <td className="p-2 text-center border-r border-slate-100 dark:border-slate-700">
                      <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
                        ast.status === "Available" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400" :
                        ast.status === "Checked_Out" ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400" :
                        "bg-amber-50 text-amber-700 dark:bg-amber-955/40 dark:text-amber-400"
                      }`}>
                        {getLocalizedStatus(ast.status)}
                      </span>
                    </td>
                    <td className="p-2 text-right border-r border-slate-100 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white">
                      ฿{ast.purchasePrice.toLocaleString()}
                    </td>
                    <td className="p-2 font-mono text-slate-500 dark:text-slate-400">{ast.serialNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAssets.length > 15 && (
              <p className="text-[10px] text-slate-400 mt-2 text-right font-mono italic">
                * Showing first 15 entries. Complete data sets are compiled below on paper snapshot reports.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Button to CREATE and SAVE snaps before exporting (ปุ่มให้ สร้างรายงานเก็บไว้ ) */}
      <div className="flex justify-center pt-2">
        <button
          onClick={handleSaveReport}
          className="px-6 py-3 bg-gradient-to-r from-indigo-650 to-indigo-550 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-2xl text-xs font-bold shadow-md cursor-pointer flex items-center gap-2 transition-all transform hover:scale-[1.01] active:scale-95"
        >
          <Plus className="w-5 h-5 text-indigo-200" /> {t.repSaveReportBtn}
        </button>
      </div>

      {/* Saved Reports Archives Collection Screen */}
      <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-700 pb-2.5">
          <Bookmark className="w-4.5 h-4.5 text-indigo-500" /> {t.repSavedReportsSection}
        </h3>
        
        {savedReports.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-400 italic text-center py-4">{t.repNoSavedReports}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedReports.map(report => (
              <div 
                key={report.id}
                className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200">{report.title}</h4>
                    <button
                      onClick={() => handleDeleteReport(report.id)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-rose-600 cursor-pointer"
                      title="Delete snapshot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono">ID: {report.id}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {t.repFilteredAssetTable}: <strong className="text-slate-800 dark:text-slate-200">{report.totalAssets} units</strong> • Total value: <strong className="text-slate-800 dark:text-slate-200">฿{report.totalValue.toLocaleString()}</strong>
                  </p>
                  <p className="text-[9px] text-slate-450 dark:text-slate-500 line-clamp-1 italic">
                    Filters: {report.filterApplied}
                  </p>
                </div>

                <div className="flex gap-2 pt-1 border-t border-slate-150 dark:border-slate-800">
                  <button
                    onClick={() => handleCopySaved(report)}
                    className="flex-1 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" /> {language === "th" ? "คัดลอกข้อมูลรายงาน" : "Copy Snapshot"}
                  </button>
                  <button
                    onClick={() => {
                      const printWin = window.open("", "_blank");
                      if (printWin) {
                        printWin.document.write(`<pre style="font-family: monospace; padding: 20px;">${report.reportText}</pre>`);
                        printWin.document.close();
                        printWin.print();
                      }
                    }}
                    className="flex-1 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border border-indigo-100 dark:border-indigo-900 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" /> {language === "th" ? "สั่งพิมพ์" : "Print Code"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Structured report selectors tab selector & layout */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
        
        {/* Toggle options */}
        <div className="flex border-b border-slate-100 dark:border-slate-750 bg-slate-50 dark:bg-slate-900/40 p-2 gap-2">
          <button
            onClick={() => setReportType("procurement")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              reportType === "procurement" 
                ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700" 
                : "text-slate-500 dark:text-slate-450 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t.repValuationSummaryTab}
          </button>
          
          <button
            onClick={() => setReportType("depreciation")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              reportType === "depreciation" 
                ? "bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 shadow-2xs border border-slate-200 dark:border-slate-700" 
                : "text-slate-500 dark:text-slate-450 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t.repDepreciationTab}
          </button>
        </div>

        {/* Main report viewer panel (Styled beautifully simulating a print page paper) */}
        <div className="p-6 md:p-10 bg-slate-50/70 dark:bg-slate-900/30 overflow-x-auto">
          <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-700 p-8 rounded-xl shadow-md space-y-6 text-slate-800 dark:text-slate-200 font-sans leading-relaxed text-xs transition-colors duration-250">
            
            {/* Report Document Header */}
            <div className="text-center space-y-1 pb-6 border-b-2 border-double border-slate-200 dark:border-slate-700">
              <h1 className="font-sans font-black uppercase text-base text-slate-900 dark:text-white tracking-tight">
                {t.repDocumentHeaderTitle}
              </h1>
              <p className="text-xs text-slate-550 dark:text-slate-400 tracking-widest leading-none font-mono uppercase">
                {t.repDocumentHeaderSub}
              </p>
              <div className="pt-3 font-mono text-[9px] text-slate-400 dark:text-slate-500 flex justify-center gap-4">
                <span>DATE: 2026-06-10 04:30 UTC</span>
                <span>STATUS: OPERATIONAL</span>
              </div>
            </div>

            {reportType === "procurement" ? (
              <>
                {/* Title */}
                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">{t.repSectionValTitle}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    {t.repSectionValSub}
                  </p>
                </div>

                {/* Categories Summary Table */}
                <table className="w-full text-left border-collapse border border-slate-150 dark:border-slate-700">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-2 border-r border-slate-150 dark:border-slate-700">{t.repTableCategory || "Category Name"}</th>
                      <th className="p-2 border-r border-slate-150 dark:border-slate-700 text-center">{t.repTableUnitCount || "Unit Count"}</th>
                      <th className="p-2 border-r border-slate-150 dark:border-slate-700 text-right">{t.repTableAvgValue || "Average Value"}</th>
                      <th className="p-2 text-right">{t.repTableAggregateCost || "Aggregate Cost"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {categorySummary.map(cat => (
                      <tr key={cat.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-2 font-bold text-slate-800 dark:text-slate-200 border-r border-slate-150 dark:border-slate-700">{cat.name}</td>
                        <td className="p-2 text-center border-r border-slate-150 dark:border-slate-700 font-mono font-bold text-slate-700 dark:text-slate-350">{cat.count}</td>
                        <td className="p-2 text-right border-r border-slate-150 dark:border-slate-700 font-mono">฿{cat.avgCost.toLocaleString()}</td>
                        <td className="p-2 text-right font-mono font-bold text-slate-950 dark:text-white">฿{cat.totalCost.toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 dark:bg-slate-900 font-bold border-t-2 border-slate-300 dark:border-slate-700">
                      <td className="p-2 border-r border-slate-150 dark:border-slate-700 uppercase font-extrabold text-slate-900 dark:text-white">{t.repTableTotalValuation || "Total Valuation"}</td>
                      <td className="p-2 text-center border-r border-slate-150 dark:border-slate-700 font-mono font-black text-slate-950 dark:text-white">{totalAssets} {t.repTableItems || "items"}</td>
                      <td className="p-2 text-right border-r border-slate-150 dark:border-slate-700 font-mono">฿{averageCost.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono font-black text-indigo-600 dark:text-indigo-400">฿{totalValue.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </>
            ) : (
              <>
                {/* Depreciation details screen options */}
                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">{t.repSectionDepTitle}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    {t.repSectionDepSub}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                    <p className="font-bold text-slate-900 dark:text-white">{t.repWarrantyStatusCard}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      <span className="font-mono text-xs font-bold text-slate-950 dark:text-white">{outOfWarrantyCount}</span> {language === "th" ? "อุปกรณ์สิ้นสุดระยะการรับประกัน ควรพิจารณาติดต่อฝ่ายสนับสนุนหรือผู้ขาย" : "devices out-of-warranty. Considers contacting manufacturer brand customer service or HP support."}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                    <p className="font-bold text-slate-900 dark:text-white">{t.repBookWriteDownCard}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      {language === "th" ? "ค่าเสื่อมราคาสะสม:" : "Total depreciation:"} <span className="font-mono text-xs font-bold text-slate-950 dark:text-white">฿{(totalValue - calculatedDepValue).toLocaleString()}</span> {language === "th" ? "บาท ถูกตัดจำหน่ายตามมูลค่าบัญชีจำลองแบบอัตราส่วนเส้นตรง" : "THB written off on simulated straight-line book values."}
                    </p>
                  </div>
                </div>

                {/* Individual item depreciation list preview */}
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500 block pt-2">{t.repHighValueHeader}</span>
                <table className="w-full text-left border-collapse border border-slate-150 dark:border-slate-750">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-2 border-r border-slate-150 dark:border-slate-755 font-sans font-bold">{t.repTableHardwareModel || "Hardware Model"}</th>
                      <th className="p-2 border-r border-slate-150 dark:border-slate-755 text-center">{t.repTableDateAcquired || "Date Acquired"}</th>
                      <th className="p-2 border-r border-slate-150 dark:border-slate-755 text-right font-sans font-bold">{t.repTableOriginalCost || "Original Cost"}</th>
                      <th className="p-2 text-right font-sans font-bold">{t.repTableSimulatedBookValue || "Simulated Book Value"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-750 font-mono text-[11px] bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {highValueAssets.slice(0, 4).map(ast => (
                      <tr key={ast.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-2 border-r border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-sans font-bold">{ast.brand} {ast.name}</td>
                        <td className="p-2 border-r border-slate-200 dark:border-slate-700 text-center">{ast.purchaseDate}</td>
                        <td className="p-2 text-right border-r border-slate-200 dark:border-slate-700 text-slate-500">฿{ast.purchasePrice.toLocaleString()}</td>
                        <td className="p-2 text-right font-bold text-slate-900 dark:text-white">฿{getDepreciatedValue(ast.purchasePrice, ast.purchaseDate).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Document Signature Signoff Segment */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex justify-between items-end gap-6">
              <div className="space-y-1">
                <span className="text-slate-400 dark:text-slate-500 font-mono text-[9px] uppercase block">{t.repOperatorHeader}</span>
                <p className="font-bold text-slate-900 dark:text-white">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">ID: {currentUser.id} • {currentUser.email}</p>
              </div>

              <div className="space-y-1.5 text-center">
                <div className="w-32 border-b border-slate-400 dark:border-slate-600 mx-auto"></div>
                <span className="text-slate-400 dark:text-slate-500 font-mono text-[9px] uppercase block">{t.repOfficialBUStamp}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    
    </div>
  );
}
