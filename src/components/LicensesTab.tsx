/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileKey, 
  Plus, 
  Calendar, 
  Users, 
  AlertTriangle, 
  Laptop, 
  Trash2,
  CheckCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  X
} from "lucide-react";
import { License, Asset } from "../types";
import { Language } from "../utils/translations";

interface LicensesTabProps {
  licenses: License[];
  assets: Asset[];
  onAddLicense: (license: Omit<License, "id">) => void;
  onUpdateLicense: (id: string, updated: Partial<License>) => void;
  onDeleteLicense: (id: string) => void;
  currentUser: { role: string };
  language: Language;
  t: any;
}

export default function LicensesTab({
  licenses,
  assets,
  onAddLicense,
  onUpdateLicense,
  onDeleteLicense,
  currentUser,
  language,
  t
}: LicensesTabProps) {
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedLicenseId, setSelectedLicenseId] = useState<string | null>(licenses[0]?.id || null);

  // Form fields
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<License["category"]>("Productivity");
  const [formKey, setFormKey] = useState("");
  const [formSeats, setFormSeats] = useState(5);
  const [formExpiryDate, setFormExpiryDate] = useState("2026-12-31");
  const [formVendor, setFormVendor] = useState("");
  const [formPurchasePrice, setFormPurchasePrice] = useState(0);
  const [formStatus, setFormStatus] = useState<License["status"]>("Active");

  const selectedLicense = licenses.find(l => l.id === selectedLicenseId);

  const saveLicenseForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formKey || !formVendor) {
      alert("Please enter a valid License Name, Cryptographic License Key, and Vendor.");
      return;
    }

    onAddLicense({
      name: formName,
      category: formCategory,
      licenseKey: formKey,
      seats: Number(formSeats),
      assignedToAssetIds: [],
      expiryDate: formExpiryDate,
      vendor: formVendor,
      purchasePrice: Number(formPurchasePrice),
      status: formStatus
    });

    setIsFormOpen(false);
    setFormName("");
    setFormKey("");
    setFormVendor("");
    setFormPurchasePrice(0);
  };

  const getStatusBadge = (status: License["status"]) => {
    switch (status) {
      case "Active":
        return <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">Active</span>;
      case "Warning":
        return <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200 animate-pulse">Warning</span>;
      default:
        return <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-full border border-rose-200">Expired</span>;
    }
  };

  return (
    <div id="licenses-tab-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left 2 columns: License list */}
      <div className="lg:col-span-2 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-sans font-bold text-xl text-slate-800">Enterprise Licenses & Warranties</h2>
            <p className="text-xs text-slate-500 mt-1">Audit software catalogs, allocation seat keys, and impending warning alerts.</p>
          </div>
          <button
            id="add-license-btn"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Log License Subscription
          </button>
        </div>

        {/* License Grid Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {licenses.map(lic => {
            const isSelected = selectedLicenseId === lic.id;
            const allocationCount = lic.assignedToAssetIds.length;
            const remainingSeats = Math.max(0, lic.seats - allocationCount);
            
            return (
              <div 
                key={lic.id}
                onClick={() => setSelectedLicenseId(lic.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                  isSelected 
                    ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-500/20" 
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 border px-1.5 py-0.5 rounded uppercase">
                      {lic.category}
                    </span>
                    {getStatusBadge(lic.status)}
                  </div>
                  
                  <h4 className="font-sans font-bold text-slate-800 text-sm leading-snug">{lic.name}</h4>
                  <p className="text-xs text-slate-500 font-medium">Vendor: <span className="text-slate-700">{lic.vendor}</span></p>
                  
                  {/* Key obfuscation helper */}
                  <div className="p-2 border border-slate-100 bg-slate-50 rounded-xl text-center">
                    <p className="font-mono text-[10px] text-slate-550 truncate select-all">{lic.licenseKey}</p>
                  </div>
                </div>

                {/* Seats calculation breakdown */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <div className="space-y-1">
                    <p className="text-slate-400 font-medium text-[10px] uppercase">Keys seat status</p>
                    <p className="font-bold text-slate-800">
                      {allocationCount} / {lic.seats} seats used 
                      <span className="text-slate-400 font-normal"> ({remainingSeats} available)</span>
                    </p>
                  </div>
                  
                  {currentUser.role === "administrator" && (
                    <button
                      title="Decommission License Record"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Remove licensing parameters for ${lic.name}? This resets associated asset references.`)) {
                          onDeleteLicense(lic.id);
                          if (selectedLicenseId === lic.id) {
                            const remaining = licenses.filter(l => l.id !== lic.id);
                            setSelectedLicenseId(remaining[0]?.id || null);
                          }
                        }
                      }}
                      className="p-1 px-2.5 text-[10px] border border-slate-100 hover:border-rose-200 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: License Inspector and Link terminals */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        {selectedLicense ? (
          <>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold bg-slate-50 border p-1 rounded">
                  {selectedLicense.category}
                </span>
                {getStatusBadge(selectedLicense.status)}
              </div>
              <h3 className="font-sans font-extrabold text-slate-800 text-md mt-4 leading-snug">
                {selectedLicense.name}
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">Acquired from: {selectedLicense.vendor}</p>
              
              <div className="space-y-2 mt-4 text-xs font-sans">
                <p className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400">Total Purchase Value:</span>
                  <span className="font-mono font-extrabold text-slate-800">฿{(selectedLicense.purchasePrice || 0).toLocaleString()}</span>
                </p>
                <p className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400">Expiration Date:</span>
                  <span className="font-semibold text-rose-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-rose-500" /> {selectedLicense.expiryDate}
                  </span>
                </p>
                <p className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-450">Active Allocated seats:</span>
                  <span className="font-bold text-slate-800">{selectedLicense.assignedToAssetIds.length} users</span>
                </p>
              </div>
            </div>

            {/* Linked hardware list */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest block">Associated Hardware Machines</span>
              {selectedLicense.assignedToAssetIds.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  This license has not been allocated to any device terminal. Assign hardware to seats.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedLicense.assignedToAssetIds.map(astId => {
                    const ast = assets.find(a => a.id === astId);
                    if (!ast) return null;
                    return (
                      <div 
                        key={astId}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Laptop className="w-4 h-4 text-indigo-500 shrink-0" />
                          <div>
                            <p className="font-bold text-slate-800">{ast.brand} {ast.name}</p>
                            <p className="text-[9px] text-slate-400 font-mono">SN: {ast.serialNumber}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="py-16 text-center text-slate-400 text-xs italic">
            Select a subscription license row to inspect allocation details.
          </div>
        )}
      </div>

      {/* --- ADD LICENSE DIALOG MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5 animate-fade-in">
                <FileKey className="w-4.5 h-4.5 text-indigo-600" /> Log Software License Parameters
              </h3>
            </div>

            <form onSubmit={saveLicenseForm} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Software Title Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Adobe Creative Cloud Teams"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Key Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as License["category"])}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  >
                    <option value="Operating System">Operating System</option>
                    <option value="Productivity">Productivity</option>
                    <option value="Development">Development</option>
                    <option value="Creative">Creative</option>
                    <option value="Security">Security</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Seats *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formSeats}
                    onChange={(e) => setFormSeats(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Cryptographic Key Code *</label>
                <input
                  type="text"
                  required
                  placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"
                  value={formKey}
                  onChange={(e) => setFormKey(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none font-mono text-center uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Supplier / Vendor *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metro Systems Corp, JetBrains s.r.o."
                  value={formVendor}
                  onChange={(e) => setFormVendor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Price (THB)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Roster status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as License["status"])}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                >
                  <option value="Active">{language === "th" ? "สิทธิการใช้งานเปิดใช้งานอยู่" : "Active Subscription"}</option>
                  <option value="Warning">{language === "th" ? "คำเตือน (ใกล้หมดอายุ / แสตนสิทธิเกิน)" : "Warning (Expiring / Over-allocated)"}</option>
                  <option value="Expired">{language === "th" ? "หมดอายุ / ยกเลิกการใช้งาน" : "Decommissioned / Expired"}</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.btnCancel || "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                >
                  {t.btnSaveLic || "Log License Keys"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
