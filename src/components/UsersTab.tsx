/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldAlert, 
  Trash2, 
  Edit3, 
  Laptop,
  CheckCircle,
  XCircle,
  X
} from "lucide-react";
import { User, UserRole, Asset } from "../types";
import { Language } from "../utils/translations";

interface UsersTabProps {
  users: User[];
  assets: Asset[];
  onAddUser: (user: Omit<User, "id">) => void;
  onUpdateUser: (id: string, updated: Partial<User>) => void;
  onDeleteUser: (id: string) => void;
  currentUser: User;
  language: Language;
  t: any;
}

export default function UsersTab({
  users,
  assets,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  currentUser,
  language,
  t
}: UsersTabProps) {
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  // Form fields
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formDepartment, setFormDepartment] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("general_staff");
  const [formPhone, setFormPhone] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "inactive">("active");
  const [formAvatar, setFormAvatar] = useState("");

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const openAddModal = () => {
    setEditingUserId(null);
    setFormName("");
    setFormEmail("");
    setFormDepartment("Computer Engineering");
    setFormRole("general_staff");
    setFormPhone("");
    setFormStatus("active");
    setFormAvatar(`https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=150&auto=format&fit=crop&q=80`);
    setIsFormOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUserId(user.id);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormDepartment(user.department);
    setFormRole(user.role);
    setFormPhone(user.phone);
    setFormStatus(user.status);
    setFormAvatar(user.avatar);
    setIsFormOpen(true);
  };

  const saveUserForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail) {
      alert("Name and Email are required fields.");
      return;
    }

    const payload = {
      name: formName,
      email: formEmail,
      department: formDepartment,
      role: formRole,
      avatar: formAvatar,
      status: formStatus,
      phone: formPhone
    };

    if (editingUserId) {
      onUpdateUser(editingUserId, payload);
    } else {
      onAddUser(payload);
    }
    
    setIsFormOpen(false);
  };

  const getUserBadgeColor = (role: UserRole) => {
    switch (role) {
      case "administrator":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "it_staff":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getUserRoleLabel = (role: UserRole) => {
    switch (role) {
      case "administrator": return "Admin Dev";
      case "it_staff": return "IT Support";
      default: return "General Staff";
    }
  };

  return (
    <div id="users-tab-root" className="space-y-6">
      
      {/* Tab Header content */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-xl text-slate-800">User & Personnel Management</h2>
          <p className="text-xs text-slate-500 mt-1">
            Delegate IT authorizations, assign staff roles, or inspect the direct asset load assigned to each team member.
          </p>
        </div>
        <button
          id="add-user-top-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      {/* Lookup controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-7 top-7" />
        <input
          id="users-search-input"
          type="text"
          placeholder="Filter personnel by name, email domain, or campus department..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9.5 pr-4 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none transition-all"
        />
      </div>

      {/* Grid listing users & assigned hardware cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredUsers.map(user => {
          // Find assets currently checked out to this user
          const userAssets = assets.filter(a => a.assigneeId === user.id);
          
          return (
            <div 
              key={user.id} 
              className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between space-y-4"
            >
              {/* User overview section */}
              <div className="flex items-start gap-3.5">
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-indigo-500/10 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-sans font-bold text-slate-800 text-sm truncate">{user.name}</h4>
                    {user.status === "active" ? (
                      <span className="flex items-center gap-0.5 text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded text-[9px] leading-none font-medium">
                        Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-0.5 text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[9px] leading-none font-medium">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[9px] text-slate-400 mt-0.5">ID: {user.id}</p>
                  
                  {/* Role badge */}
                  <div className="mt-1.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getUserBadgeColor(user.role)} font-semibold`}>
                      {getUserRoleLabel(user.role)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Department details */}
              <div className="space-y-1.5 text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                <p className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 w-16">Dept:</span>
                  <span className="truncate">{user.department}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono">{user.phone || "No direct phone"}</span>
                </p>
              </div>

              {/* Dynamic list of rentals under user */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider block">Assigned Equipment ({userAssets.length})</span>
                {userAssets.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No assets checked out.</p>
                ) : (
                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                    {userAssets.map(ast => (
                      <div key={ast.id} className="flex items-center gap-2 p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-lg text-[10px] text-slate-700">
                        <Laptop className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span className="font-semibold truncate">{ast.brand} {ast.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Row controls */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => openEditModal(user)}
                  className="p-1 px-2.5 bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg border border-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3 h-3" /> Edit Profile
                </button>

                {currentUser.role === "administrator" && user.id !== currentUser.id && (
                  <button
                    onClick={() => {
                      if (userAssets.length > 0) {
                        alert("Please return or reasssign all physical assets holding by this staff first!");
                        return;
                      }
                      if (confirm(`Remove custom user ${user.name} from the roster databases?`)) {
                        onDeleteUser(user.id);
                      }
                    }}
                    className="p-1 px-2.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- ADD / EDIT USER DIALOG MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-sans font-bold text-slate-800 text-sm">
                {editingUserId ? `Edit Staff Profile: ${formName}` : "Add Staff Member"}
              </h3>
            </div>

            <form onSubmit={saveUserForm} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Somchai Dev"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. somchai.d@bu.ac.th"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Campus Department</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Graphics, Finance"
                  value={formDepartment}
                  onChange={(e) => setFormDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">System Role</label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                >
                  <option value="administrator">Administrator (Full Write Ops)</option>
                  <option value="it_staff">IT Staff Support (Hardware Actions)</option>
                  <option value="general_staff">General Staff (ReadOnly Views)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Phone Contact</label>
                <input
                  type="text"
                  placeholder="e.g. +66 81-XXX-XXXX"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">{language === "th" ? "สถานะการปฏิบัติงาน" : "Staff Allocation Status"}</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as "active" | "inactive")}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                >
                  <option value="active">{language === "th" ? "ปฏิบัติงานอยู่" : "Active"}</option>
                  <option value="inactive">{language === "th" ? "พ้นสภาพ / ไม่ได้ปฏิบัติงาน" : "Inactive / Resigned"}</option>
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
                  {editingUserId ? (language === "th" ? "บันทึกการแก้ไข" : "Apply Status") : t.userAddBtn || "Add Personnel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
