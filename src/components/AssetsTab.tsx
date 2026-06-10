/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  UserCheck, 
  RotateCcw, 
  Plus, 
  Layers, 
  Barcode, 
  Info,
  Calendar,
  DollarSign,
  Briefcase,
  Upload,
  Image as ImageIcon,
  CheckCircle,
  Eye,
  Settings,
  MapPin,
  Tag,
  ShieldCheck,
  X
} from "lucide-react";
import { Asset, User, Location, AssetCategory, AssetStatus } from "../types";

interface AssetsTabProps {
  assets: Asset[];
  users: User[];
  locations: Location[];
  onAddAsset: (asset: Omit<Asset, "id">) => void;
  onUpdateAsset: (id: string, updated: Partial<Asset>) => void;
  onDeleteAsset: (id: string) => void;
  onCheckout: (assetId: string, userId: string, locationId: string) => void;
  onReturn: (assetId: string) => void;
  currentUser: User;
  language: string;
  t: any;
}

// Visual category templates for easy asset creation
const PRESET_IMAGE_LIBRARY = [
  { label: "MacBook Pro", url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&auto=format&fit=crop&q=80" },
  { label: "ThinkPad Laptop", url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=300&auto=format&fit=crop&q=80" },
  { label: "UltraSharp Display", url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&auto=format&fit=crop&q=80" },
  { label: "Workstation Desktop", url: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=300&auto=format&fit=crop&q=80" },
  { label: "Network Rack/Router", url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&auto=format&fit=crop&q=80" },
  { label: "iPad Display", url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&auto=format&fit=crop&q=80" },
  { label: "Pro Mirrorless Camera", url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&auto=format&fit=crop&q=80" }
];

export default function AssetsTab({
  assets,
  users,
  locations,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onCheckout,
  onReturn,
  currentUser,
  language,
  t
}: AssetsTabProps) {
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  
  // Dialog / Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Active selection states
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  
  // Drag-and-drop simulated variables
  const [dragActive, setDragActive] = useState(false);
  const [simulatedFile, setSimulatedFile] = useState<{ name: string; url: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<AssetCategory>("Laptop");
  const [formBrand, setFormBrand] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formSerial, setFormSerial] = useState("");
  const [formStatus, setFormStatus] = useState<AssetStatus>("Available");
  const [formLocation, setFormLocation] = useState("");
  const [formPurchaseDate, setFormPurchaseDate] = useState("2026-06-10");
  const [formPurchasePrice, setFormPurchasePrice] = useState(0);
  const [formWarrantyExpiry, setFormWarrantyExpiry] = useState("2027-06-10");
  const [formSpecs, setFormSpecs] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [selectedImageUrl, setSelectedImageUrl] = useState("");

  // Checkout Fields
  const [checkoutUserId, setCheckoutUserId] = useState("");
  const [checkoutLocationId, setCheckoutLocationId] = useState("");

  // Unique Brands helper
  const uniqueBrands = Array.from(new Set(assets.map(a => a.brand))).filter(Boolean);

  // Handle Drag simulated file upload
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      // Simulate file upload with Unsplash fallback base on name search or standard laptop icon
      const mockUrl = PRESET_IMAGE_LIBRARY[Math.floor(Math.random() * PRESET_IMAGE_LIBRARY.length)].url;
      setSimulatedFile({ name: file.name, url: mockUrl });
      setSelectedImageUrl(mockUrl);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const mockUrl = PRESET_IMAGE_LIBRARY[Math.floor(Math.random() * PRESET_IMAGE_LIBRARY.length)].url;
      setSimulatedFile({ name: file.name, url: mockUrl });
      setSelectedImageUrl(mockUrl);
    }
  };

  const openAddModal = () => {
    setEditingAssetId(null);
    setFormName("");
    setFormCategory("Laptop");
    setFormBrand("");
    setFormModel("");
    setFormSerial(`SN-${Math.floor(100000 + Math.random() * 900000)}`);
    setFormStatus("Available");
    setFormLocation(locations[0]?.id || "");
    setFormPurchaseDate("2026-06-10");
    setFormPurchasePrice(0);
    setFormWarrantyExpiry("2027-06-10");
    setFormSpecs("");
    setFormNotes("");
    setSimulatedFile(null);
    setSelectedImageUrl(PRESET_IMAGE_LIBRARY[0].url);
    setIsFormOpen(true);
  };

  const openEditModal = (asset: Asset) => {
    setEditingAssetId(asset.id);
    setFormName(asset.name);
    setFormCategory(asset.category);
    setFormBrand(asset.brand);
    setFormModel(asset.model);
    setFormSerial(asset.serialNumber);
    setFormStatus(asset.status);
    setFormLocation(asset.locationId);
    setFormPurchaseDate(asset.purchaseDate);
    setFormPurchasePrice(asset.purchasePrice);
    setFormWarrantyExpiry(asset.warrantyExpiry);
    setFormSpecs(asset.specs || "");
    setFormNotes(asset.notes || "");
    setSimulatedFile(null);
    setSelectedImageUrl(asset.image || PRESET_IMAGE_LIBRARY[0].url);
    setIsFormOpen(true);
  };

  const saveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formBrand || !formModel) {
      alert("Please fill in high-priority fields: Device Name, Brand, and Model.");
      return;
    }

    const payload = {
      name: formName,
      category: formCategory,
      brand: formBrand,
      model: formModel,
      serialNumber: formSerial,
      status: formStatus,
      locationId: formLocation,
      purchaseDate: formPurchaseDate,
      purchasePrice: Number(formPurchasePrice),
      warrantyExpiry: formWarrantyExpiry,
      specs: formSpecs,
      notes: formNotes,
      image: selectedImageUrl,
      assigneeId: editingAssetId ? (assets.find(a => a.id === editingAssetId)?.assigneeId || null) : null
    };

    if (editingAssetId) {
      onUpdateAsset(editingAssetId, payload);
    } else {
      onAddAsset(payload);
    }

    setIsFormOpen(false);
  };

  const handleCheckoutClick = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCheckoutUserId(users[0]?.id || "");
    setCheckoutLocationId(locations[0]?.id || "");
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAssetId && checkoutUserId && checkoutLocationId) {
      onCheckout(selectedAssetId, checkoutUserId, checkoutLocationId);
      setIsCheckoutOpen(false);
      setSelectedAssetId(null);
    }
  };

  // View asset detail card helper
  const handleViewDetailClick = (assetId: string) => {
    setSelectedAssetId(assetId);
    setIsDetailsOpen(true);
  };

  // Filter lists base on multi fields
  const filteredAssets = assets.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.specs && item.specs.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    const matchesLocation = selectedLocation === "All" || item.locationId === selectedLocation;
    const matchesBrand = selectedBrand === "All" || item.brand === selectedBrand;

    return matchesSearch && matchesCategory && matchesStatus && matchesLocation && matchesBrand;
  });

  const activeAsset = assets.find(a => a.id === selectedAssetId);

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case "Available":
        return <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-semibold rounded-full border border-emerald-200">Available</span>;
      case "Checked_Out":
        return <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[11px] font-semibold rounded-full border border-blue-200">Checked Out</span>;
      case "In_Maintenance":
        return <span className="px-2 py-1 bg-amber-50 text-amber-700 text-[11px] font-semibold rounded-full border border-amber-200">In Maintenance</span>;
      case "Retired":
        return <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[11px] font-semibold rounded-full border border-slate-300">Retired</span>;
      default:
        return <span className="px-2 py-1 bg-rose-50 text-rose-700 text-[11px] font-semibold rounded-full border border-rose-200">Lost</span>;
    }
  };

  return (
    <div id="assets-tab-root" className="space-y-6">
      
      {/* Title & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-bold text-xl text-slate-800">Operational Asset Registry</h2>
          <p className="text-xs text-slate-500 mt-1">
            Conduct full lifecycle actions, audit individual item specifications, or check-out hardware to staff.
          </p>
        </div>
        <button
          id="add-asset-top-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register New Asset
        </button>
      </div>

      {/* Advanced Search & Filtering Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Main search bar */}
          <div className="flex-1 relative">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-3" />
            <input
              id="registry-main-search"
              type="text"
              placeholder="Search by device name, model, serial code, or specific specs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9.5 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none transition-all placeholder:text-slate-400"
            />
          </div>
          
          {/* Quick Clear Button */}
          {(searchQuery || selectedCategory !== "All" || selectedStatus !== "All" || selectedLocation !== "All" || selectedBrand !== "All") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedStatus("All");
                setSelectedLocation("All");
                setSelectedBrand("All");
              }}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-medium cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Filter Selection Panel */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          {/* Category Dropdown */}
          <div className="space-y-1">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs text-slate-700 outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="All">All Categories</option>
              <option value="Laptop">Laptop</option>
              <option value="Desktop">Desktop</option>
              <option value="Server">Server</option>
              <option value="Monitor">Monitor</option>
              <option value="Networking">Networking</option>
              <option value="Mobile Device">Mobile Device</option>
              <option value="Accessory">Accessory</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="space-y-1">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Operational Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs text-slate-700 outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Checked_Out">Checked Out</option>
              <option value="In_Maintenance">Under Maintenance</option>
              <option value="Retired">Decommissioned</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {/* Campus Location Dropdown */}
          <div className="space-y-1">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Assigned Location</label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs text-slate-700 outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="All">All Spaces</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.room} ({loc.building.split(" ")[0]})
                </option>
              ))}
            </select>
          </div>

          {/* Device Brand Dropdown */}
          <div className="space-y-1">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Brand Manufacturer</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs text-slate-700 outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="All">All Brands</option>
              {uniqueBrands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Assets Table Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <span className="font-sans text-xs text-slate-500 font-semibold">
            Filtered: <span className="text-slate-900">{filteredAssets.length}</span> out of {assets.length} items
          </span>
        </div>
        
        <div className="overflow-x-auto">
          {filteredAssets.length === 0 ? (
            <div className="py-16 text-center text-slate-400 space-y-2">
              <span className="text-lg">🔍</span>
              <p className="text-xs font-semibold">No assets found matching specifications.</p>
              <p className="text-[11px]">Iterate your query or add custom hardware assets to state.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/30 text-slate-500 font-mono text-[10px] font-bold uppercase tracking-wider">
                  <th className="px-5 py-3">Asset Code</th>
                  <th className="px-5 py-3">Visual representation</th>
                  <th className="px-5 py-3">Brand / Specifications</th>
                  <th className="px-5 py-3">Location Room</th>
                  <th className="px-5 py-3">Assignee</th>
                  <th className="px-5 py-3">Price / Value</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {filteredAssets.map(item => {
                  const location = locations.find(loc => loc.id === item.locationId);
                  const assignee = users.find(u => u.id === item.assigneeId);
                  
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-bold text-slate-400">
                        {item.id}
                      </td>
                      <td className="px-5 py-4">
                        <img
                          src={item.image || PRESET_IMAGE_LIBRARY[0].url}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-10 object-cover rounded-lg ring-1 ring-slate-100 bg-slate-100"
                        />
                      </td>
                      <td className="px-5 py-4 min-w-[180px]">
                        <p className="font-bold text-slate-900 group-hover:text-indigo-600 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Brand: {item.brand} • Model: {item.model}</p>
                        <p className="text-[10px] text-slate-500 truncate max-w-xs">{item.specs}</p>
                      </td>
                      <td className="px-5 py-4">
                        {location ? (
                          <div>
                            <p className="font-semibold text-slate-800">{location.room}</p>
                            <p className="text-[10px] text-slate-400">{location.building}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {assignee ? (
                          <div className="flex items-center gap-1.5">
                            <img
                              src={assignee.avatar}
                              alt={assignee.name}
                              referrerPolicy="no-referrer"
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            <span className="font-medium text-slate-800">{assignee.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Not assigned</span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                        ฿{item.purchasePrice ? item.purchasePrice.toLocaleString() : "0"}
                      </td>
                      <td className="px-5 py-4 text-center">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="px-5 py-4 text-right space-y-1.5">
                        <div className="flex justify-end gap-1.5">
                          <button
                            title="Interactive Specs Details"
                            onClick={() => handleViewDetailClick(item.id)}
                            className="p-1.5 bg-slate-50 text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            title="Update Specs Form"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 bg-slate-50 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {currentUser.role === "administrator" && (
                            <button
                              title="Delete equipment completely"
                              onClick={() => {
                                if (confirm(`Remove ${item.brand} ${item.name} from inventory database completely?`)) {
                                  onDeleteAsset(item.id);
                                }
                              }}
                              className="p-1.5 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Action buttons based on status */}
                        <div className="flex justify-end">
                          {item.status === "Available" ? (
                            <button
                              onClick={() => handleCheckoutClick(item.id)}
                              className="px-2 py-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-full flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <UserCheck className="w-3 h-3" /> Check-out
                            </button>
                          ) : item.status === "Checked_Out" ? (
                            <button
                              onClick={() => onReturn(item.id)}
                              className="px-2 py-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-full flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" /> Return Asset
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- ADD / EDIT ASSET DIALOG MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-sans font-bold text-slate-800 text-sm">
                {editingAssetId ? `Update Specs: ${formName}` : "Register New Physical Asset"}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={saveForm} className="overflow-y-auto p-6 space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Device Primary Title */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Device Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MacBook Pro 16\"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                  />
                </div>

                {/* Category Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Model Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as AssetCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                  >
                    <option value="Laptop">Laptop</option>
                    <option value="Desktop">Desktop</option>
                    <option value="Server">Server</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Networking">Networking</option>
                    <option value="Mobile Device">Mobile Device</option>
                    <option value="Accessory">Accessory</option>
                  </select>
                </div>

                {/* Device Brand */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Brand Manufacturer *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apple, Dell, TP-Link"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                  />
                </div>

                {/* Model ID */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Model Code / Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A2991, XPS-13"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                  />
                </div>

                {/* Serial Keys */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Barcode / Serial Number</label>
                  <input
                    type="text"
                    placeholder="Unique factory serial"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none font-mono"
                  />
                </div>

                {/* Operational Status */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Lifecycle Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AssetStatus)}
                    disabled={editingAssetId ? false : true} /* default available on add */
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-250 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:opacity-60"
                  >
                    <option value="Available">Available</option>
                    <option value="Checked_Out">Checked Out (Assign)</option>
                    <option value="In_Maintenance font-semibold text-amber-600">In Maintenance</option>
                    <option value="Retired">Decommissioned</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                {/* Building Location */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Default Hub Room</label>
                  <select
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                  >
                    {locations.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.building} - {loc.room}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Acquisition date */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" /> Procurement Date
                  </label>
                  <input
                    type="date"
                    value={formPurchaseDate}
                    onChange={(e) => setFormPurchaseDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                  />
                </div>

                {/* Purchase Cost */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-slate-400" /> Purchase Price (THB)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none font-mono"
                  />
                </div>

                {/* Warranty Expire */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-slate-400" /> Warranty Expiration
                  </label>
                  <input
                    type="date"
                    value={formWarrantyExpiry}
                    onChange={(e) => setFormWarrantyExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                  />
                </div>
              </div>

              {/* Hardware specifications details area */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Technical Specifications</label>
                <textarea
                  placeholder="CPU specs, graphics, capacity, interfaces, memory sizes etc."
                  value={formSpecs}
                  onChange={(e) => setFormSpecs(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none font-mono"
                />
              </div>

              {/* Diagnostic Notes */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Operational / Maintenance Notes</label>
                <textarea
                  placeholder="Extra description about condition, custom IP configurations, network details or technician remarks."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-xs outline-none"
                />
              </div>

              {/* Drag-and-drop simulated file attachment / Premium Preset Images Selector */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Device Asset Image</label>
                
                {/* Drag zone */}
                <div 
                  id="image-drag-uploader"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                    dragActive ? "border-indigo-600 bg-indigo-50/40" : "border-slate-200 hover:bg-slate-50/50"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  
                  {simulatedFile ? (
                    <div className="flex items-center justify-center gap-2 text-indigo-700">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <span className="text-xs font-semibold">{simulatedFile.name} (Ready to upload)</span>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-slate-500">
                      <Upload className="w-6 h-6 mx-auto text-slate-400" />
                      <p className="text-xs font-semibold">Simulated Drag & Drop Image or Click to Select</p>
                      <p className="text-[10px] text-slate-400 font-mono">Accepts JPG/PNG formats (Will apply premium mockup layout)</p>
                    </div>
                  )}
                </div>

                {/* Premium preset list library helper */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-medium">Or select from high-end preset stock:</span>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {PRESET_IMAGE_LIBRARY.map((preset, idx) => {
                      const isSelected = selectedImageUrl === preset.url;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedImageUrl(preset.url);
                            setSimulatedFile(null);
                          }}
                          className={`flex-shrink-0 relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                            isSelected ? "border-indigo-600 ring-2 ring-indigo-500/25" : "border-transparent"
                          }`}
                        >
                          <img src={preset.url} alt={preset.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action commands */}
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
                  {editingAssetId ? (t.btnSave || "Save Changes") : (t.btnSaveAsset || "Create Asset")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- IN-DEPTH SPECS CARD MODAL --- */}
      {isDetailsOpen && activeAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="relative h-44 bg-slate-100 overflow-hidden">
              <img
                src={activeAsset.image || PRESET_IMAGE_LIBRARY[0].url}
                alt={activeAsset.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-xs p-1.5 rounded-full cursor-pointer hover:bg-white" onClick={() => setIsDetailsOpen(false)}>
                <X className="w-4.5 h-4.5 text-slate-700" />
              </div>
              <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider text-white">
                {activeAsset.category}
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">{activeAsset.brand}</p>
                <h3 className="font-sans font-bold text-slate-800 text-lg">{activeAsset.name}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {getStatusBadge(activeAsset.status)}
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    ID: {activeAsset.id}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-mono text-[9px] uppercase">Model SKU</span>
                  <span className="font-medium text-slate-800">{activeAsset.model}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-mono text-[9px] uppercase">Factory Serial</span>
                  <span className="font-mono font-semibold text-slate-800">{activeAsset.serialNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-mono text-[9px] uppercase">Original Cost</span>
                  <span className="font-mono font-bold text-slate-800">฿{(activeAsset.purchasePrice || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-mono text-[9px] uppercase">Warranty Ends</span>
                  <span className="font-medium text-slate-800">{activeAsset.warrantyExpiry}</span>
                </div>
              </div>

              {activeAsset.specs && (
                <div className="border-t border-slate-100 pt-3">
                  <span className="text-slate-400 block font-mono text-[9px] uppercase mb-1">Hardware Profile specs</span>
                  <p className="bg-slate-50 p-2 text-[11px] rounded border border-slate-100 text-slate-700 font-mono whitespace-pre-line leading-relaxed">
                    {activeAsset.specs}
                  </p>
                </div>
              )}

              {activeAsset.notes && (
                <div className="border-t border-slate-100 pt-3">
                  <span className="text-slate-400 block font-mono text-[9px] uppercase mb-1">Activity Notes</span>
                  <p className="text-xs text-slate-600 italic">
                    {activeAsset.notes}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="px-5 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Close Profile Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CHECKOUT SIGN-OUT MODAL --- */}
      {isCheckoutOpen && activeAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-indigo-50/35">
              <h3 className="font-sans font-bold text-indigo-900 text-sm">Assign Equipment Check-Out</h3>
              <p className="text-[11px] text-indigo-700 mt-0.5">Device: {activeAsset.brand} {activeAsset.name}</p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-4">
              {/* Personnel Select list */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Assignee Staff Member</label>
                <select
                  required
                  value={checkoutUserId}
                  onChange={(e) => setCheckoutUserId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                >
                  <option value="">-- Choose Staff Personnel --</option>
                  {users.filter(u => u.status === "active").map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.department})
                    </option>
                  ))}
                </select>
              </div>

              {/* Physical check-out office / classroom address */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Physical Allocation Office / Lab</label>
                <select
                  required
                  value={checkoutLocationId}
                  onChange={(e) => setCheckoutLocationId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                >
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {loc.room} - {loc.building}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t.btnCancel || "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                >
                  {language === "th" ? "อนุมัติการเบิกจ่าย" : "Approve Allocation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
