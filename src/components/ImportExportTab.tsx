/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileDown, 
  FileUp, 
  Copy, 
  Check, 
  Upload, 
  FileSpreadsheet, 
  Download, 
  RefreshCcw, 
  ShieldAlert,
  ClipboardCheck,
  Code
} from "lucide-react";
import { Asset, User, Location } from "../types";

interface ImportExportTabProps {
  assets: Asset[];
  users: User[];
  locations: Location[];
  onImportFullState: (imported: { assets?: Asset[]; users?: User[]; locations?: Location[] }) => void;
  onResetToFactoryMock: () => void;
}

export default function ImportExportTab({
  assets,
  users,
  locations,
  onImportFullState,
  onResetToFactoryMock
}: ImportExportTabProps) {
  
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState("");
  const [importStatus, setImportStatus] = useState<{ type: "success" | "error" | null; msg: string }>({ type: null, msg: "" });

  // Compile full system state as JSON string
  const getSystemBackupJSON = () => {
    const backup = {
      timestamp: new Date().toISOString(),
      creator: "BU IT Administrator",
      assets,
      users,
      locations
    };
    return JSON.stringify(backup, null, 2);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(getSystemBackupJSON());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(getSystemBackupJSON());
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `AssetFlow_Backup_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const parseAndApplyImport = () => {
    if (!importText.trim()) {
      setImportStatus({ type: "error", msg: "Please paste a valid JSON backup payload first." });
      return;
    }

    try {
      const parsed = JSON.parse(importText);
      
      // Validation checklist
      if (!parsed.assets && !parsed.users && !parsed.locations) {
        setImportStatus({ type: "error", msg: "Invalid format. JSON must contain at least one of 'assets', 'users' or 'locations' lists." });
        return;
      }

      onImportFullState({
        assets: parsed.assets,
        users: parsed.users,
        locations: parsed.locations
      });

      setImportStatus({ type: "success", msg: "System state imported successfully! View the changes in other workspace tabs." });
      setImportText("");
    } catch (err: any) {
      setImportStatus({ type: "error", msg: `Parsing error: ${err?.message || "Invalid JSON syntax structure"}` });
    }
  };

  // Convert current assets to standard CSV string for spreadsheet calculations
  const getAssetsCSV = () => {
    const headers = ["ID", "Name", "Category", "Brand", "Model", "Serial", "Status", "PurchasePrice", "PurchaseDate", "WarrantyExpiry"];
    const rows = assets.map(a => [
      a.id,
      `"${a.name.replace(/"/g, '""')}"`,
      a.category,
      a.brand,
      a.model,
      a.serialNumber,
      a.status,
      a.purchasePrice,
      a.purchaseDate,
      a.warrantyExpiry
    ]);
    
    return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  };

  const handleDownloadCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(getAssetsCSV());
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", csvContent);
    downloadAnchor.setAttribute("download", `AssetFlow_Registry_Export_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="import-export-root" className="space-y-6">
      
      {/* Tab Header */}
      <div>
        <h2 className="font-sans font-bold text-xl text-slate-800">Advanced Data Management Suite</h2>
        <p className="text-xs text-slate-500 mt-1">Export your hardware catalogs dynamically to CSV/JSON, load external registers, or restore system parameters to default values.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: Backup / Export Options */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 text-indigo-600 font-mono text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-3">
            <FileDown className="w-4.5 h-4.5" /> Back Up & Export Registry Data
          </div>

          <div className="space-y-4">
            <p className="text-xs text-slate-500 leading-relaxed">
              Exporting allows you to create point-in-time snapshots of physical assets, registered IT staff accounts, and branches. Files downloaded can be directly re-uploaded to restore states.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* CSV Download Trigger */}
              <button
                onClick={handleDownloadCSV}
                className="p-4 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-250 rounded-2xl text-left cursor-pointer transition-colors group"
              >
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl w-max group-hover:bg-emerald-100 transition-colors">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h4 className="font-sans font-bold text-slate-800 text-xs mt-3">Download Assets in CSV</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Optimized format for imports into Microsoft Excel or Google Sheets.</p>
              </button>

              {/* JSON Backup Download Trigger */}
              <button
                onClick={handleDownloadJSON}
                className="p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-250 rounded-2xl text-left cursor-pointer transition-colors group"
              >
                <div className="p-2 bg-indigo-50 text-indigo-650 rounded-xl w-max group-hover:bg-indigo-100 transition-colors">
                  <Code className="w-5 h-5" />
                </div>
                <h4 className="font-sans font-bold text-slate-800 text-xs mt-3">Download Full JSON System Snapshot</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Comprehensive structured backup including Users, Assets & Spaces.</p>
              </button>
            </div>

            {/* Structured State Copy Sandbox */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                <span>Backup Clipboard Code</span>
                <button
                  onClick={handleCopyToClipboard}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy JSON
                    </>
                  )}
                </button>
              </div>
              <div className="p-3 border border-slate-150 bg-slate-50 rounded-xl">
                <pre className="font-mono text-[9px] text-slate-450 h-32 overflow-y-auto whitespace-pre">
                  {getSystemBackupJSON()}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Restore / Upload / Import Options */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 text-indigo-600 font-mono text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 pb-3">
            <FileUp className="w-4.5 h-4.5" /> Restore & Import Registry State
          </div>

          <div className="space-y-4">
            <p className="text-xs text-slate-500 leading-relaxed">
              Paste a formatted JSON snapshot code directly in the sandbox below to override or expand active state variables.
            </p>

            {/* Input sandbox text area */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Input JSON Snapshot</label>
              <textarea
                placeholder='Paste backup content like: { "assets": [], "users": [] }'
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={7}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none font-mono placeholder:text-slate-400"
              />
            </div>

            {/* Import Status Alert */}
            {importStatus.type && (
              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                importStatus.type === "success" 
                  ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                  : "bg-rose-50 border-rose-100 text-rose-800"
              }`}>
                {importStatus.msg}
              </div>
            )}

            <button
              onClick={parseAndApplyImport}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Upload className="w-4 h-4" /> Validate & Apply Snapshot
            </button>

            {/* Restore to Factory Backup Block */}
            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <div className="flex items-start gap-2 text-[11px] text-slate-500 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p>
                  <span className="font-bold text-slate-800">System Override Safeguard:</span> If your active states or data models become corrupted, you can flash parameters back to original university campus presets.
                </p>
              </div>

              <button
                onClick={() => {
                  if (confirm("Restore the complete system to factory university presets? All custom assets created in this session will be overwritten.")) {
                    onResetToFactoryMock();
                    setImportStatus({ type: "success", msg: "State restored back to original campus presets!" });
                  }
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCcw className="w-3.5 h-3.5" /> Flash University Factory Presets
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
