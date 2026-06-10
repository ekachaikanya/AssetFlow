/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  History, 
  Search, 
  Filter, 
  Trash2, 
  Laptop, 
  User, 
  MapPin, 
  ShieldAlert, 
  FileKey,
  ShieldCheck,
  RotateCcw
} from "lucide-react";
import { AuditLog } from "../types";

interface AuditLogsTabProps {
  logs: AuditLog[];
  onClearLogs: () => void;
  currentUser: { role: string };
}

export default function AuditLogsTab({
  logs,
  onClearLogs,
  currentUser
}: AuditLogsTabProps) {
  
  const [searchQuery, setSearchQuery] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>("All");

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.targetName.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesType = targetTypeFilter === "All" || log.targetType === targetTypeFilter;

    return matchesSearch && matchesType;
  });

  const getLogIcon = (type: AuditLog["targetType"]) => {
    switch (type) {
      case "Asset":
        return <Laptop className="w-4 h-4 text-blue-500" />;
      case "User":
        return <User className="w-4 h-4 text-indigo-500" />;
      case "Location":
        return <MapPin className="w-4 h-4 text-emerald-500" />;
      case "License":
        return <FileKey className="w-4 h-4 text-amber-500" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-slate-500" />;
    }
  };

  const getLogTypeBadge = (type: AuditLog["targetType"]) => {
    switch (type) {
      case "Asset":
        return <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[9px] font-bold border border-blue-100 uppercase">Hardware</span>;
      case "User":
        return <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[9px] font-bold border border-indigo-100 uppercase">Staff</span>;
      case "Location":
        return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold border border-emerald-100 uppercase">Location</span>;
      case "License":
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-[9px] font-bold border border-amber-100 uppercase">Software</span>;
      default:
        return <span className="px-2 py-0.5 bg-slate-50 text-slate-600 rounded text-[9px] font-bold border border-slate-200 uppercase">Access</span>;
    }
  };

  return (
    <div id="audit-tab-root" className="space-y-6">
      
      {/* Tab Header content */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-xl text-slate-800">System Transaction Logs</h2>
          <p className="text-xs text-slate-500 mt-1">
            Read-only immutable historical audit trails of system allocations, administrative registrations, and staff role delegations.
          </p>
        </div>
        
        {currentUser.role === "administrator" && logs.length > 0 && (
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear all historical audit trails? This action is irreversible.")) {
                onClearLogs();
              }
            }}
            className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 border border-rose-200 hover:border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Reset Logs Archive
          </button>
        )}
      </div>

      {/* Lookup controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-3" />
          <input
            id="logs-search-input"
            type="text"
            placeholder="Search by administrator email, transaction actions, or target descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none transition-all"
          />
        </div>

        {/* Type select */}
        <div className="w-full md:w-52 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={targetTypeFilter}
            onChange={(e) => setTargetTypeFilter(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="All">All Operations Types</option>
            <option value="Asset">Hardware Assets</option>
            <option value="User">Staff Personnel</option>
            <option value="Location">HQ Locations</option>
            <option value="License">Software Licenses</option>
            <option value="Auth">System Access Logs</option>
          </select>
        </div>
      </div>

      {/* Log Feed Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-x-auto">
          {filteredLogs.length === 0 ? (
            <div className="py-16 text-center text-slate-400 space-y-2">
              <span className="text-xl">📋</span>
              <p className="text-xs font-semibold">No operational entries recorded in the log databases.</p>
              <p className="text-[11px]">Perform check-outs, add team members, or record equipment to seed trails.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-550 font-mono text-[10px] font-bold uppercase tracking-wider">
                  <th className="px-5 py-3">Timestamp (UTC)</th>
                  <th className="px-5 py-3">Roster Class</th>
                  <th className="px-5 py-3">Registered Action</th>
                  <th className="px-5 py-3">Coordinator Access</th>
                  <th className="px-5 py-3">Target Reference</th>
                  <th className="px-5 py-3">Technical Description Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-650">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-5 py-4 font-mono text-[10px] text-slate-450 whitespace-nowrap">
                      {new Date(log.timestamp).toISOString().replace("T", " ").substring(0, 19)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {getLogIcon(log.targetType)}
                        {getLogTypeBadge(log.targetType)}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-800">
                      {log.action}
                    </td>
                    <td className="px-5 py-4 text-[11px] font-medium text-indigo-600 font-mono">
                      {log.userEmail}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800 max-w-xs truncate">
                      {log.targetName}
                    </td>
                    <td className="px-5 py-4 text-slate-500 italic max-w-sm font-sans text-[11px] leading-relaxed">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
