/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Asset, Location, License, AuditLog, Notification } from "../types";

export const mockUsers: User[] = [
  {
    id: "USR-001",
    name: "Ekachai K.",
    email: "ekachai.k@bu.ac.th",
    department: "Computer Engineering",
    role: "administrator",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    status: "active",
    phone: "+66 81-234-5678"
  },
  {
    id: "USR-002",
    name: "Somchai Dev",
    email: "somchai.d@bu.ac.th",
    department: "Information Technology",
    role: "it_staff",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    status: "active",
    phone: "+66 89-876-5432"
  },
  {
    id: "USR-003",
    name: "Somsri Office",
    email: "somsri.o@bu.ac.th",
    department: "Human Resources",
    role: "general_staff",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    status: "active",
    phone: "+66 85-333-2211"
  },
  {
    id: "USR-004",
    name: "Wichai Finance",
    email: "wichai.f@bu.ac.th",
    department: "Finance",
    role: "general_staff",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    status: "active",
    phone: "+66 86-444-5566"
  },
  {
    id: "USR-005",
    name: "Anong Designer",
    email: "anong.d@bu.ac.th",
    department: "Marketing & Design",
    role: "general_staff",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    status: "active",
    phone: "+66 82-555-8899"
  },
  {
    id: "USR-006",
    name: "Nutthapon Cyber",
    email: "nutthapon.c@bu.ac.th",
    department: "Security Operations",
    role: "it_staff",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    status: "inactive",
    phone: "+66 87-111-2222"
  }
];

export const mockLocations: Location[] = [
  {
    id: "LOC-001",
    branch: "Main Campus (Rangsit)",
    building: "Building 9 (Engineering)",
    floor: "Floor 4",
    room: "Room 402 - Lab A",
    description: "Advanced computing Lab equipped with dual-screen workstation systems."
  },
  {
    id: "LOC-002",
    branch: "Main Campus (Rangsit)",
    building: "Building 9 (Engineering)",
    floor: "Floor 2",
    room: "Room 205 - IT Operations",
    description: "Main server and IT support room. Safe lockers are placed here."
  },
  {
    id: "LOC-003",
    branch: "Main Campus (Rangsit)",
    building: "Building 3 (Business Admin)",
    floor: "Floor 5",
    room: "Room 512 - Finance & HR Office",
    description: "Staff cubicles and administrative documents archive room."
  },
  {
    id: "LOC-004",
    branch: "City Campus (Kluaynamthai)",
    building: "Building A (Creative Incubation)",
    floor: "Floor 3",
    room: "Room 301 - Design Studio",
    description: "Creative space equipped with drawing tablets, high-end Macs, and VR rigs."
  },
  {
    id: "LOC-005",
    branch: "Main Campus (Rangsit)",
    building: "Library Tower",
    floor: "Floor 1",
    room: "Makerspace Lounge",
    description: "Laptops loan station and 3D printing labs for academic projects."
  }
];

export const mockAssets: Asset[] = [
  {
    id: "AST-2026-001",
    name: "MacBook Pro 16\" M3 Max",
    category: "Laptop",
    model: "A2991 - Space Black",
    brand: "Apple",
    serialNumber: "C02F99X0MD6R",
    status: "Checked_Out",
    assigneeId: "USR-005",
    locationId: "LOC-004",
    purchaseDate: "2026-01-15",
    purchasePrice: 114900,
    warrantyExpiry: "2029-01-15",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&auto=format&fit=crop&q=80",
    specs: "Apple M3 Max 16-Core CPU, 40-Core GPU, 48GB Unified Memory, 1TB SSD",
    notes: "Assigned to Lead Designer for 4K video rendering and UX prototypes. Kept with a hard-shell protective case."
  },
  {
    id: "AST-2026-002",
    name: "Dell UltraSharp 32\" 4K USB-C Hub Monitor",
    category: "Monitor",
    model: "U3223QE",
    brand: "Dell",
    serialNumber: "CN-09YT8K-74445",
    status: "Checked_Out",
    assigneeId: "USR-005",
    locationId: "LOC-004",
    purchaseDate: "2026-01-20",
    purchasePrice: 34500,
    warrantyExpiry: "2029-01-20",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&auto=format&fit=crop&q=80",
    specs: "31.5-inch 4K UHD, IPS Black Technology, RJ45 Ethernet Hub, 90W Power Delivery",
    notes: "Connected to MacBook workstation in Kluaynamthai design studio."
  },
  {
    id: "AST-2026-003",
    name: "ThinkPad X1 Carbon Gen 12",
    category: "Laptop",
    model: "X1-CARBON-G12",
    brand: "Lenovo",
    serialNumber: "R90X8YT9",
    status: "Checked_Out",
    assigneeId: "USR-001",
    locationId: "LOC-001",
    purchaseDate: "2025-10-10",
    purchasePrice: 72900,
    warrantyExpiry: "2026-10-10",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=300&auto=format&fit=crop&q=80",
    specs: "Intel Core Ultra 7 155U, 32GB LPDDR5x, 1TB NVMe Gen4, 14\" WUXGA IPS Touch",
    notes: "Acquired for teaching and dean office representation. Standard on-site warranty."
  },
  {
    id: "AST-2026-004",
    name: "Ubiquiti UniFi Dream Machine SE",
    category: "Networking",
    model: "UDM-SE",
    brand: "Ubiquiti",
    serialNumber: "802AA81E5B3C",
    status: "In_Maintenance",
    assigneeId: null,
    locationId: "LOC-002",
    purchaseDate: "2025-05-02",
    purchasePrice: 22800,
    warrantyExpiry: "2026-05-02",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&auto=format&fit=crop&q=80",
    specs: "Enterprise security gateway with integrated 8-port PoE switch, dual WAN, and 3.5\" bay",
    notes: "Suffering random reboots during peak hours. Needs firmware flashing and fan diagnostic."
  },
  {
    id: "AST-2026-005",
    name: "HP LaserJet Pro MFP 4103dw",
    category: "Accessory",
    model: "MFP-4103DW",
    brand: "HP",
    serialNumber: "MXL9221B6T",
    status: "Available",
    assigneeId: null,
    locationId: "LOC-003",
    purchaseDate: "2025-08-22",
    purchasePrice: 19800,
    warrantyExpiry: "2027-08-22",
    image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=300&auto=format&fit=crop&q=80",
    specs: "Monochrome duplex printer, scanner, copier. High fidelity duplex automatic document feeder",
    notes: "Placed in admin office corridor, configured with dynamic IP 192.168.10.45."
  },
  {
    id: "AST-2026-006",
    name: "Custom Training Desktop (RTX 4090)",
    category: "Desktop",
    model: "AI-TRAIN-WS-02",
    brand: "Supermicro / Custom",
    serialNumber: "SN-2025-RTX4090-09",
    status: "Checked_Out",
    assigneeId: "USR-002",
    locationId: "LOC-001",
    purchaseDate: "2025-11-05",
    purchasePrice: 145000,
    warrantyExpiry: "2027-11-05",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=300&auto=format&fit=crop&q=80",
    specs: "AMD Ryzen Threadripper 7960X (24 Cores), Nvidia RTX 4090 24GB, 128GB DDR5 ECC, 4TB SSD",
    notes: "Configured as local LLM and deep learning node. Enabled with SSH. Fan curve is set to aggressive."
  },
  {
    id: "AST-2026-007",
    name: "iPad Pro 13\" M4 Wi-Fi",
    category: "Mobile Device",
    model: "A2925 - Silver",
    brand: "Apple",
    serialNumber: "DLP912X4MT0L",
    status: "Checked_Out",
    assigneeId: "USR-003",
    locationId: "LOC-003",
    purchaseDate: "2026-03-01",
    purchasePrice: 48900,
    warrantyExpiry: "2027-03-01",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&auto=format&fit=crop&q=80",
    specs: "Tandem OLED Display, Apple M4 Chip, 256GB Storage, Apple Pencil Pro bundled",
    notes: "For digital sign-offs, conference board meetings and administrative checklist recordings."
  },
  {
    id: "AST-2026-008",
    name: "Sony Alpha 7 IV Mirrorless Camera",
    category: "Accessory",
    model: "ILCE-7M4",
    brand: "Sony",
    serialNumber: "SN-7728105",
    status: "Available",
    assigneeId: null,
    locationId: "LOC-004",
    purchaseDate: "2025-06-12",
    purchasePrice: 82900,
    warrantyExpiry: "2026-06-12",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&auto=format&fit=crop&q=80",
    specs: "33MP Full-Frame Exmor R CMOS Sensor, BIONZ XR Image Processor, 4K 60p Movie Recording",
    notes: "Reserved for PR activities, university marketing content, and student engineering expos."
  },
  {
    id: "AST-2026-009",
    name: "Cisco Catalyst 9300 24-Port Switch",
    category: "Networking",
    model: "C9300L-24P-4G",
    brand: "Cisco",
    serialNumber: "FOC2510N23Y",
    status: "Retired",
    assigneeId: null,
    locationId: "LOC-002",
    purchaseDate: "2019-04-12",
    purchasePrice: 94000,
    warrantyExpiry: "2024-04-12",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&auto=format&fit=crop&q=80",
    specs: "24-Port PoE+ with Gigabit uplinks, stackable design, Layer 3 advanced routing.",
    notes: "Decommissioned in May 2024. Mainboard burned after a lighting surge. Keeps as spare parts."
  }
];

export const mockLicenses: License[] = [
  {
    id: "LIC-001",
    name: "Adobe Creative Cloud All Apps Teams Edition",
    category: "Creative",
    licenseKey: "ACCA-9921-XRTB-LL91-2026",
    seats: 5,
    assignedToAssetIds: ["AST-2026-001", "AST-2026-007"],
    expiryDate: "2027-02-15",
    vendor: "Adobe System (Thailand)",
    purchasePrice: 62400,
    status: "Active"
  },
  {
    id: "LIC-002",
    name: "Microsoft 365 Business Premium Plan",
    category: "Productivity",
    licenseKey: "M365B-XXXX-777T-99PL-COMP",
    seats: 25,
    assignedToAssetIds: ["AST-2026-003", "AST-2026-005", "AST-2026-007"],
    expiryDate: "2026-06-30",
    vendor: "Metro Systems Corp",
    purchasePrice: 195000,
    status: "Warning"
  },
  {
    id: "LIC-003",
    name: "IntelliJ IDEA Ultimate Academic License",
    category: "Development",
    licenseKey: "JB-IDEA-ULT-2025-ENG",
    seats: 50,
    assignedToAssetIds: ["AST-2026-006", "AST-2026-003"],
    expiryDate: "2026-12-31",
    vendor: "JetBrains s.r.o.",
    purchasePrice: 0,
    status: "Active"
  },
  {
    id: "LIC-004",
    name: "Kaspersky Endpoint Security Cloud Plus",
    category: "Security",
    licenseKey: "KASP-CLOUD-SEC-92183",
    seats: 10,
    assignedToAssetIds: ["AST-2026-003"],
    expiryDate: "2026-05-10",
    vendor: "Kaspersky APAC",
    purchasePrice: 18500,
    status: "Expired"
  }
];

export const mockLogs: AuditLog[] = [
  {
    id: "LOG-001",
    timestamp: "2026-06-09T08:30:00Z",
    userEmail: "ekachai.k@bu.ac.th",
    action: "User Authentication",
    targetType: "Auth",
    targetId: "USR-001",
    targetName: "Ekachai K.",
    details: "Logged in successfully from developer station IP 192.168.10.12 (Admin Panel access granted)"
  },
  {
    id: "LOG-002",
    timestamp: "2026-06-08T14:15:00Z",
    userEmail: "somchai.d@bu.ac.th",
    action: "Check-out Asset",
    targetType: "Asset",
    targetId: "AST-2026-001",
    targetName: "MacBook Pro 16\" M3 Max",
    details: "Assigned asset to user Anong Designer (USR-005) at Kluaynamthai branch location Room 301"
  },
  {
    id: "LOG-003",
    timestamp: "2026-06-07T10:45:00Z",
    userEmail: "somchai.d@bu.ac.th",
    action: "Log Diagnostic",
    targetType: "Asset",
    targetId: "AST-2026-004",
    targetName: "Ubiquiti UniFi Dream Machine SE",
    details: "Changed status to In Maintenance. Issue: Device reboots randomly."
  },
  {
    id: "LOG-004",
    timestamp: "2026-06-05T09:00:00Z",
    userEmail: "ekachai.k@bu.ac.th",
    action: "Add New License",
    targetType: "License",
    targetId: "LIC-001",
    targetName: "Adobe Creative Cloud",
    details: "Purchased Adobe CC 5 Seats Teams Edition for computer graphics design curriculum"
  },
  {
    id: "LOG-005",
    timestamp: "2026-06-03T16:20:00Z",
    userEmail: "somchai.d@bu.ac.th",
    action: "Update Location",
    targetType: "Location",
    targetId: "LOC-001",
    targetName: "Room 402 - Lab A",
    details: "Updated description. Set capacity to 24 workstation seats."
  }
];

export const mockNotifications: Notification[] = [
  {
    id: "NOT-001",
    type: "warranty",
    title: "Warranty Expiring Soon",
    description: "MacBook Pro 14\" (AST-2026-003) warranty will expire on 2026-10-10. Consider applying for AppleCare extensions.",
    date: "2026-06-09T09:00:00Z",
    isRead: false,
    severity: "warning"
  },
  {
    id: "NOT-002",
    type: "license",
    title: "License Over-allocation Guard",
    description: "Kaspersky Endpoint Security (LIC-004) has status: EXPIRED. Please renew subscription to keep 10 client devices protected.",
    date: "2026-06-08T15:30:00Z",
    isRead: false,
    severity: "critical"
  },
  {
    id: "NOT-003",
    type: "maintenance",
    title: "Asset Awaiting Repair",
    description: "UniFi Dream Machine SE (AST-2026-004) has been sitting in maintenance for 3 days. Assigned technician: Somchai Dec.",
    date: "2026-06-07T11:00:00Z",
    isRead: true,
    severity: "info"
  }
];
