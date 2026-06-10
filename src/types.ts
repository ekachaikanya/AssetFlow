/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "administrator" | "it_staff" | "general_staff";

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  avatar: string;
  status: "active" | "inactive";
  phone: string;
}

export type AssetCategory = "Laptop" | "Desktop" | "Server" | "Monitor" | "Networking" | "Mobile Device" | "Accessory";

export type AssetStatus = "Available" | "Checked_Out" | "In_Maintenance" | "Retired" | "Lost";

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  model: string;
  brand: string;
  serialNumber: string;
  status: AssetStatus;
  assigneeId: string | null;
  locationId: string;
  purchaseDate: string;
  purchasePrice: number;
  warrantyExpiry: string;
  image?: string;
  notes?: string;
  specs?: string;
}

export interface Location {
  id: string;
  building: string;
  floor: string;
  room: string;
  branch: string;
  description?: string;
}

export interface License {
  id: string;
  name: string;
  category: "Operating System" | "Productivity" | "Development" | "Security" | "Creative";
  licenseKey: string;
  seats: number;
  assignedToAssetIds: string[]; // linked assets using this license
  expiryDate: string;
  vendor: string;
  purchasePrice: number;
  status: "Active" | "Expired" | "Warning";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  targetType: "Asset" | "User" | "Location" | "License" | "Auth";
  targetId: string;
  targetName: string;
  details: string;
}

export interface Notification {
  id: string;
  type: "warranty" | "maintenance" | "license" | "system";
  title: string;
  description: string;
  date: string;
  isRead: boolean;
  severity: "info" | "warning" | "critical";
}
