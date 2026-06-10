/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  MapPin, 
  Plus, 
  Laptop, 
  Trash2, 
  Building2, 
  Eye, 
  Compass,
  ArrowRight,
  ChevronRight,
  Library,
  X
} from "lucide-react";
import { Location, Asset } from "../types";
import { Language } from "../utils/translations";

interface LocationsTabProps {
  locations: Location[];
  assets: Asset[];
  onAddLocation: (location: Omit<Location, "id">) => void;
  onDeleteLocation: (id: string) => void;
  currentUser: { role: string };
  language: Language;
  t: any;
}

export default function LocationsTab({
  locations,
  assets,
  onAddLocation,
  onDeleteLocation,
  currentUser,
  language,
  t
}: LocationsTabProps) {
  
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(locations[0]?.id || null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form states
  const [formBranch, setFormBranch] = useState("Main Campus (Rangsit)");
  const [formBuilding, setFormBuilding] = useState("");
  const [formFloor, setFormFloor] = useState("");
  const [formRoom, setFormRoom] = useState("");
  const [formDescription, setFormDescription] = useState("");

  const selectedLocation = locations.find(l => l.id === selectedLocationId);
  
  // Assets housed in selected location
  const localAssets = assets.filter(a => a.locationId === selectedLocationId);

  const saveLocationForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBuilding || !formRoom) {
      alert("Building and Room variables are required to catalog physical spaces.");
      return;
    }

    onAddLocation({
      branch: formBranch,
      building: formBuilding,
      floor: formFloor ? `${formFloor}` : "Floor 1",
      room: formRoom,
      description: formDescription
    });

    setIsFormOpen(false);
    setFormBuilding("");
    setFormFloor("");
    setFormRoom("");
    setFormDescription("");
  };

  return (
    <div id="locations-tab-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left 2 columns: List spaces cataloged */}
      <div className="lg:col-span-2 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-sans font-bold text-xl text-slate-800">Campus & Building Registry</h2>
            <p className="text-xs text-slate-500 mt-1">Catalog campus wings, IT depots, laboratories, and support workspace corridors.</p>
          </div>
          <button
            id="add-loc-btn"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Space
          </button>
        </div>

        {/* Location cards stack list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {locations.map(loc => {
            const itemCount = assets.filter(a => a.locationId === loc.id).length;
            const isSelected = selectedLocationId === loc.id;
            
            return (
              <div 
                key={loc.id}
                onClick={() => setSelectedLocationId(loc.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                  isSelected 
                    ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-500/20" 
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-medium">Branch Location</span>
                    <MapPin className={`w-4 h-4 ${isSelected ? "text-indigo-600" : "text-slate-400"}`} />
                  </div>
                  <h4 className="font-sans font-bold text-slate-800 text-sm leading-tight">{loc.room}</h4>
                  <p className="text-[11px] text-slate-500 font-medium">{loc.building} ({loc.floor})</p>
                  <p className="text-[10px] text-slate-400 leading-normal italic">{loc.description || "No supplemental coordinates provided."}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {itemCount} Assets Cataloged
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-0.5 hover:text-indigo-600">
                      View items <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    
                    {currentUser.role === "administrator" && locations.length > 1 && (
                      <button
                        title="Delete space"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (itemCount > 0) {
                            alert("You cannot close physical locations while active assets are still assigned here. Relocate items first!");
                            return;
                          }
                          if (confirm(`Remove location space ${loc.room} from catalog?`)) {
                            onDeleteLocation(loc.id);
                            if (selectedLocationId === loc.id) {
                              const remaining = locations.filter(l => l.id !== loc.id);
                              setSelectedLocationId(remaining[0]?.id || null);
                            }
                          }
                        }}
                        className="p-1 text-slate-300 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right column: Space Details Inspector & equipment breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        {selectedLocation ? (
          <>
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-mono text-[10px] font-bold uppercase tracking-wider">
                <Compass className="w-4 h-4" /> Space Coordinates
              </div>
              <h3 className="font-sans font-extrabold text-slate-800 text-md mt-2 flex items-center gap-1.5">
                {selectedLocation.room}
              </h3>
              <p className="text-xs text-slate-500 font-semibold">{selectedLocation.building} • {selectedLocation.floor}</p>
              <p className="text-xs text-slate-400 mt-2 italic font-sans border-l-2 border-indigo-200 pl-2.5">
                {selectedLocation.description || "No customized desk plans or capacity summaries provided for location."}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest block">Stored Equipment Room List ({localAssets.length})</span>
              {localAssets.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  This room is currently empty. Feel free to re-allocate assets here via the registry tab.
                </div>
              ) : (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {localAssets.map(ast => (
                    <div 
                      key={ast.id}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs border border-slate-100 flex items-center gap-3 transition-colors"
                    >
                      <img 
                        src={ast.image} 
                        alt={ast.name} 
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover bg-slate-200" 
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 truncate">{ast.brand} {ast.name}</p>
                        <p className="text-[10px] text-slate-450 font-mono truncate">Model: {ast.model} • SN: {ast.serialNumber}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="py-16 text-center text-slate-400 text-xs italic">
            Select a coordinates card from the layout registry to view inside assets.
          </div>
        )}
      </div>

      {/* --- ADD LOCATION DIALOG MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-slate-500" /> Catalog Campus Location Space
              </h3>
            </div>

            <form onSubmit={saveLocationForm} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Branch Location Domain</label>
                <select
                  value={formBranch}
                  onChange={(e) => setFormBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                >
                  <option value="Main Campus (Rangsit)">Main Campus (Rangsit)</option>
                  <option value="City Campus (Kluaynamthai)">City Campus (Kluaynamthai)</option>
                  <option value="Secondary Warehouse Suite">Secondary Warehouse Suite</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Building Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Building 9 (Engineering)"
                  value={formBuilding}
                  onChange={(e) => setFormBuilding(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Floor Wing</label>
                <input
                  type="text"
                  placeholder="e.g. Floor 4, Ground Floor"
                  value={formFloor}
                  onChange={(e) => setFormFloor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Room Catalog *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Room 402 - Scientific Lab A"
                  value={formRoom}
                  onChange={(e) => setFormRoom(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">{language === "th" ? "คำอธิบายพิกัด / ความจุห้อง" : "Coordinates Description / Capacity"}</label>
                <textarea
                  placeholder={language === "th" ? "เช่น ห้องปฏิบัติการวิจัยคอมพิวเตอร์กราฟิก รองรับ 25 ที่นั่ง" : "e.g. Advanced processing lab, capacity 25 dual workstation seats."}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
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
                  {t.locAddBtn || "Register Location"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
    </div>
  );
}
