// Inventory Database for Barcode/QR Code Scanning
// Contains materials, equipment, and tools with barcode/SKU information

export interface InventoryItem {
  id: string;
  barcode: string;
  qrCode?: string;
  name: string;
  category: 'material' | 'equipment' | 'tool' | 'safety' | 'consumable';
  subcategory: string;
  brand?: string;
  model?: string;
  description: string;
  unit: string;
  unitPrice: number;
  currency: string;
  supplier?: string;
  supplierSku?: string;
  imageUrl?: string;
  specifications?: Record<string, string>;
  safetyInfo?: string;
  warrantyInfo?: string;
  minStockLevel?: number;
  reorderPoint?: number;
  isHazardous?: boolean;
  storageRequirements?: string;
  expirationTracking?: boolean;
  serialNumberRequired?: boolean;
  lastUpdated: string;
}

export interface EquipmentUsageLog {
  id: string;
  equipmentId: string;
  equipmentName: string;
  barcode: string;
  jobId: string;
  jobTitle: string;
  userId: string;
  userName: string;
  action: 'checked_out' | 'checked_in' | 'maintenance' | 'inspection' | 'repair' | 'damaged' | 'lost';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  notes?: string;
  photoUrl?: string;
  hoursUsed?: number;
  fuelLevel?: number;
  meterReading?: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'needs_repair';
  timestamp: string;
}

export interface ScannedItemResult {
  found: boolean;
  item?: InventoryItem;
  recentUsage?: EquipmentUsageLog[];
  currentStatus?: {
    checkedOut: boolean;
    checkedOutBy?: string;
    checkedOutJob?: string;
    lastLocation?: string;
    lastActivity?: string;
  };
  stockInfo?: {
    onHand: number;
    allocated: number;
    available: number;
    onOrder: number;
  };
}

// Sample inventory database
export const inventoryDatabase: InventoryItem[] = [
  // Materials
  {
    id: 'mat-001',
    barcode: '012345678901',
    name: '2x4x8 Premium Kiln-Dried Lumber',
    category: 'material',
    subcategory: 'lumber',
    brand: 'Georgia-Pacific',
    description: 'Premium grade kiln-dried lumber for framing and general construction',
    unit: 'piece',
    unitPrice: 8.97,
    currency: 'USD',
    supplier: 'Home Depot',
    supplierSku: 'GP-2X4X8-KD',
    specifications: {
      'Dimensions': '1.5" x 3.5" x 96"',
      'Wood Species': 'Southern Yellow Pine',
      'Grade': 'Premium',
      'Moisture Content': '< 19%',
    },
    minStockLevel: 50,
    reorderPoint: 100,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'mat-002',
    barcode: '012345678902',
    name: '12/2 Romex NM-B Wire - 250ft',
    category: 'material',
    subcategory: 'electrical',
    brand: 'Southwire',
    description: 'Non-metallic sheathed cable for residential wiring',
    unit: 'roll',
    unitPrice: 189.00,
    currency: 'USD',
    supplier: 'Electrical Supply Depot',
    supplierSku: 'SW-122-250',
    specifications: {
      'Wire Gauge': '12 AWG',
      'Conductors': '2 + Ground',
      'Length': '250 ft',
      'Voltage Rating': '600V',
    },
    minStockLevel: 5,
    reorderPoint: 10,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'mat-003',
    barcode: '012345678903',
    name: 'Quikrete Concrete Mix - 80lb',
    category: 'material',
    subcategory: 'concrete',
    brand: 'Quikrete',
    description: 'Original concrete mix for general construction',
    unit: 'bag',
    unitPrice: 6.47,
    currency: 'USD',
    supplier: 'Home Depot',
    supplierSku: 'QK-CM-80',
    specifications: {
      'Weight': '80 lbs',
      'Yield': '0.6 cu ft',
      'Strength': '4000 PSI',
    },
    storageRequirements: 'Keep dry, store off ground',
    minStockLevel: 20,
    reorderPoint: 50,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'mat-004',
    barcode: '012345678904',
    name: '1/2" PEX Tubing - 300ft',
    category: 'material',
    subcategory: 'plumbing',
    brand: 'SharkBite',
    description: 'Flexible cross-linked polyethylene tubing for water supply',
    unit: 'roll',
    unitPrice: 89.00,
    currency: 'USD',
    supplier: 'Ferguson',
    supplierSku: 'SB-PEX-12-300',
    specifications: {
      'Size': '1/2 inch',
      'Length': '300 ft',
      'Pressure Rating': '160 PSI',
    },
    warrantyInfo: '25-year warranty',
    minStockLevel: 3,
    reorderPoint: 5,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'mat-005',
    barcode: '012345678905',
    name: 'R-30 Fiberglass Batts',
    category: 'material',
    subcategory: 'insulation',
    brand: 'Owens Corning',
    description: 'Unfaced fiberglass insulation for attic floors',
    unit: 'bag',
    unitPrice: 67.98,
    currency: 'USD',
    supplier: "Lowe's",
    supplierSku: 'OC-R30-UF',
    specifications: {
      'R-Value': 'R-30',
      'Width': '15 inches',
      'Coverage': '31.25 sq ft',
    },
    safetyInfo: 'Wear protective gear - gloves, mask, long sleeves',
    minStockLevel: 10,
    reorderPoint: 20,
    lastUpdated: '2025-01-01T00:00:00Z',
  },

  // Equipment
  {
    id: 'equip-001',
    barcode: 'EQ-2024-001',
    qrCode: 'PROJOB-EQ-001',
    name: 'DeWalt 20V MAX Cordless Drill',
    category: 'equipment',
    subcategory: 'power_tools',
    brand: 'DeWalt',
    model: 'DCD791D2',
    description: 'Compact brushless drill/driver with 2 batteries',
    unit: 'each',
    unitPrice: 199.00,
    currency: 'USD',
    supplier: 'Tool Warehouse',
    specifications: {
      'Voltage': '20V MAX',
      'Chuck Size': '1/2 inch',
      'Max Torque': '620 in-lbs',
      'Speed': '0-550/0-2000 RPM',
    },
    warrantyInfo: '3-year limited warranty',
    serialNumberRequired: true,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'equip-002',
    barcode: 'EQ-2024-002',
    qrCode: 'PROJOB-EQ-002',
    name: 'Milwaukee M18 Circular Saw',
    category: 'equipment',
    subcategory: 'power_tools',
    brand: 'Milwaukee',
    model: '2631-20',
    description: '7-1/4" brushless circular saw',
    unit: 'each',
    unitPrice: 249.00,
    currency: 'USD',
    supplier: 'Tool Warehouse',
    specifications: {
      'Blade Size': '7-1/4 inch',
      'No-Load Speed': '5,000 RPM',
      'Bevel Capacity': '50°',
      'Cut Depth at 90°': '2-1/2 inch',
    },
    warrantyInfo: '5-year limited warranty',
    serialNumberRequired: true,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'equip-003',
    barcode: 'EQ-2024-003',
    qrCode: 'PROJOB-EQ-003',
    name: 'Bosch Rotary Laser Level',
    category: 'equipment',
    subcategory: 'measuring',
    brand: 'Bosch',
    model: 'GRL800-20HVK',
    description: 'Self-leveling rotary laser with receiver',
    unit: 'each',
    unitPrice: 599.00,
    currency: 'USD',
    supplier: 'Survey Equipment Co',
    specifications: {
      'Range': '800 ft',
      'Accuracy': '±1/8 inch at 100 ft',
      'Self-Leveling': '±5°',
      'IP Rating': 'IP56',
    },
    warrantyInfo: '3-year limited warranty',
    serialNumberRequired: true,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'equip-004',
    barcode: 'EQ-2024-004',
    qrCode: 'PROJOB-EQ-004',
    name: 'Honda Generator EU2200i',
    category: 'equipment',
    subcategory: 'power',
    brand: 'Honda',
    model: 'EU2200i',
    description: 'Portable inverter generator, super quiet',
    unit: 'each',
    unitPrice: 1149.00,
    currency: 'USD',
    supplier: 'Power Equipment Direct',
    specifications: {
      'Running Watts': '1800W',
      'Starting Watts': '2200W',
      'Fuel Tank': '0.95 gal',
      'Run Time': '8.1 hrs at 25% load',
      'Noise Level': '48-57 dBA',
    },
    warrantyInfo: '3-year residential warranty',
    serialNumberRequired: true,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'equip-005',
    barcode: 'EQ-2024-005',
    qrCode: 'PROJOB-EQ-005',
    name: 'Scaffolding Set - 5ft x 5ft',
    category: 'equipment',
    subcategory: 'access',
    brand: 'Werner',
    model: 'SRS-72',
    description: 'Rolling scaffold tower with guardrails',
    unit: 'set',
    unitPrice: 450.00,
    currency: 'USD',
    supplier: 'Safety Equipment Inc',
    specifications: {
      'Platform Height': '5 ft',
      'Platform Size': '5 x 5 ft',
      'Load Capacity': '1000 lbs',
      'Casters': '5 inch locking',
    },
    safetyInfo: 'Inspect before each use. Lock casters when in use.',
    warrantyInfo: '1-year warranty',
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'equip-006',
    barcode: 'EQ-2024-006',
    qrCode: 'PROJOB-EQ-006',
    name: 'Concrete Mixer - 3.5 cu ft',
    category: 'equipment',
    subcategory: 'concrete',
    brand: 'Kushlan',
    model: '350DD',
    description: 'Portable concrete mixer with steel drum',
    unit: 'each',
    unitPrice: 389.00,
    currency: 'USD',
    supplier: 'Concrete Supply Co',
    specifications: {
      'Drum Capacity': '3.5 cu ft',
      'Motor': '1/2 HP',
      'Voltage': '120V',
      'Drum Speed': '27 RPM',
    },
    warrantyInfo: '1-year warranty',
    serialNumberRequired: true,
    lastUpdated: '2025-01-01T00:00:00Z',
  },

  // Tools
  {
    id: 'tool-001',
    barcode: 'TL-2024-001',
    name: 'Stanley 25ft Tape Measure',
    category: 'tool',
    subcategory: 'measuring',
    brand: 'Stanley',
    model: 'FATMAX',
    description: '25ft tape measure with magnetic tip',
    unit: 'each',
    unitPrice: 29.97,
    currency: 'USD',
    supplier: 'Home Depot',
    specifications: {
      'Length': '25 ft',
      'Width': '1-1/4 inch',
      'Standout': '13 ft',
    },
    minStockLevel: 10,
    reorderPoint: 20,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'tool-002',
    barcode: 'TL-2024-002',
    name: 'Estwing Framing Hammer',
    category: 'tool',
    subcategory: 'hand_tools',
    brand: 'Estwing',
    model: 'E3-22SM',
    description: '22oz steel framing hammer with shock reduction grip',
    unit: 'each',
    unitPrice: 54.99,
    currency: 'USD',
    supplier: 'Tool Warehouse',
    specifications: {
      'Weight': '22 oz',
      'Handle': 'Steel with vinyl grip',
      'Face': 'Milled',
    },
    warrantyInfo: 'Lifetime warranty',
    minStockLevel: 5,
    reorderPoint: 10,
    lastUpdated: '2025-01-01T00:00:00Z',
  },

  // Safety Equipment
  {
    id: 'safety-001',
    barcode: 'SF-2024-001',
    name: 'Hard Hat - Class E',
    category: 'safety',
    subcategory: 'head_protection',
    brand: '3M',
    model: 'H-701R',
    description: 'Ratchet suspension hard hat, white',
    unit: 'each',
    unitPrice: 24.99,
    currency: 'USD',
    supplier: 'Safety First Supply',
    specifications: {
      'Class': 'E (Electrical)',
      'Type': 'Type I',
      'Color': 'White',
      'Suspension': '4-point ratchet',
    },
    safetyInfo: 'Replace after impact or every 5 years',
    expirationTracking: true,
    minStockLevel: 20,
    reorderPoint: 30,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'safety-002',
    barcode: 'SF-2024-002',
    name: 'Safety Vest - Class 2',
    category: 'safety',
    subcategory: 'visibility',
    brand: 'Ergodyne',
    model: 'GloWear 8210HL',
    description: 'High-visibility safety vest with reflective strips',
    unit: 'each',
    unitPrice: 12.99,
    currency: 'USD',
    supplier: 'Safety First Supply',
    specifications: {
      'Class': 'Class 2',
      'Color': 'Lime',
      'Size': 'L/XL',
      'Closure': 'Hook & Loop',
    },
    minStockLevel: 30,
    reorderPoint: 50,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'safety-003',
    barcode: 'SF-2024-003',
    name: 'Safety Glasses - Clear',
    category: 'safety',
    subcategory: 'eye_protection',
    brand: '3M',
    model: 'SecureFit 400',
    description: 'Anti-fog safety glasses with clear lens',
    unit: 'each',
    unitPrice: 8.99,
    currency: 'USD',
    supplier: 'Safety First Supply',
    specifications: {
      'Lens': 'Clear',
      'Coating': 'Anti-fog, Anti-scratch',
      'UV Protection': '99.9%',
      'ANSI': 'Z87.1+',
    },
    minStockLevel: 50,
    reorderPoint: 100,
    lastUpdated: '2025-01-01T00:00:00Z',
  },

  // Consumables
  {
    id: 'cons-001',
    barcode: 'CN-2024-001',
    name: 'Construction Adhesive - 28oz',
    category: 'consumable',
    subcategory: 'adhesives',
    brand: 'Liquid Nails',
    model: 'LN-901',
    description: 'Heavy duty construction adhesive',
    unit: 'tube',
    unitPrice: 7.98,
    currency: 'USD',
    supplier: 'Home Depot',
    specifications: {
      'Size': '28 oz',
      'Cure Time': '24 hours',
      'Working Time': '15 minutes',
    },
    storageRequirements: 'Store between 40°F and 100°F',
    expirationTracking: true,
    minStockLevel: 20,
    reorderPoint: 40,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
  {
    id: 'cons-002',
    barcode: 'CN-2024-002',
    name: 'Deck Screws #9 x 2.5" - 5lb',
    category: 'consumable',
    subcategory: 'fasteners',
    brand: 'GRK',
    model: 'RT Composite',
    description: 'Coated deck screws for composite and wood',
    unit: 'box',
    unitPrice: 42.97,
    currency: 'USD',
    supplier: 'Home Depot',
    specifications: {
      'Size': '#9 x 2-1/2"',
      'Quantity': '~350 screws',
      'Drive': 'Star (T-25)',
      'Coating': 'Climatek',
    },
    minStockLevel: 10,
    reorderPoint: 20,
    lastUpdated: '2025-01-01T00:00:00Z',
  },
];

// Sample equipment usage logs
export const equipmentUsageLogs: EquipmentUsageLog[] = [
  {
    id: 'log-001',
    equipmentId: 'equip-001',
    equipmentName: 'DeWalt 20V MAX Cordless Drill',
    barcode: 'EQ-2024-001',
    jobId: 'job-1',
    jobTitle: 'Johnson Residence',
    userId: 'user-1',
    userName: 'Mike Torres',
    action: 'checked_out',
    location: {
      latitude: 30.2672,
      longitude: -97.7431,
      address: '123 Main St, Austin, TX',
    },
    condition: 'excellent',
    timestamp: '2025-12-15T08:00:00Z',
  },
  {
    id: 'log-002',
    equipmentId: 'equip-003',
    equipmentName: 'Bosch Rotary Laser Level',
    barcode: 'EQ-2024-003',
    jobId: 'job-2',
    jobTitle: 'Smith Kitchen Remodel',
    userId: 'user-2',
    userName: 'Carlos Rivera',
    action: 'checked_out',
    location: {
      latitude: 32.7767,
      longitude: -96.7970,
      address: '456 Oak Ave, Dallas, TX',
    },
    condition: 'good',
    timestamp: '2025-12-14T09:30:00Z',
  },
];

// Current equipment status tracking
export const equipmentStatus: Record<string, {
  checkedOut: boolean;
  checkedOutBy?: string;
  checkedOutJob?: string;
  lastLocation?: string;
  lastActivity?: string;
}> = {
  'equip-001': {
    checkedOut: true,
    checkedOutBy: 'Mike Torres',
    checkedOutJob: 'Johnson Residence',
    lastLocation: '123 Main St, Austin, TX',
    lastActivity: '2025-12-15T08:00:00Z',
  },
  'equip-002': {
    checkedOut: false,
    lastLocation: 'Main Warehouse',
    lastActivity: '2025-12-13T17:00:00Z',
  },
  'equip-003': {
    checkedOut: true,
    checkedOutBy: 'Carlos Rivera',
    checkedOutJob: 'Smith Kitchen Remodel',
    lastLocation: '456 Oak Ave, Dallas, TX',
    lastActivity: '2025-12-14T09:30:00Z',
  },
  'equip-004': {
    checkedOut: false,
    lastLocation: 'Main Warehouse',
    lastActivity: '2025-12-12T16:00:00Z',
  },
  'equip-005': {
    checkedOut: false,
    lastLocation: 'Main Warehouse',
    lastActivity: '2025-12-10T14:00:00Z',
  },
  'equip-006': {
    checkedOut: false,
    lastLocation: 'Main Warehouse',
    lastActivity: '2025-12-11T11:00:00Z',
  },
};

// Stock levels
export const stockLevels: Record<string, {
  onHand: number;
  allocated: number;
  available: number;
  onOrder: number;
}> = {
  'mat-001': { onHand: 150, allocated: 45, available: 105, onOrder: 0 },
  'mat-002': { onHand: 8, allocated: 2, available: 6, onOrder: 5 },
  'mat-003': { onHand: 75, allocated: 30, available: 45, onOrder: 0 },
  'mat-004': { onHand: 6, allocated: 1, available: 5, onOrder: 0 },
  'mat-005': { onHand: 25, allocated: 10, available: 15, onOrder: 0 },
  'tool-001': { onHand: 15, allocated: 0, available: 15, onOrder: 0 },
  'tool-002': { onHand: 8, allocated: 0, available: 8, onOrder: 0 },
  'safety-001': { onHand: 35, allocated: 5, available: 30, onOrder: 0 },
  'safety-002': { onHand: 45, allocated: 10, available: 35, onOrder: 0 },
  'safety-003': { onHand: 80, allocated: 15, available: 65, onOrder: 50 },
  'cons-001': { onHand: 30, allocated: 8, available: 22, onOrder: 0 },
  'cons-002': { onHand: 18, allocated: 5, available: 13, onOrder: 0 },
};

// Lookup function
export function lookupByBarcode(barcode: string): ScannedItemResult {
  const item = inventoryDatabase.find(
    i => i.barcode === barcode || i.qrCode === barcode
  );

  if (!item) {
    return { found: false };
  }

  const result: ScannedItemResult = {
    found: true,
    item,
  };

  // Add equipment-specific info
  if (item.category === 'equipment') {
    result.currentStatus = equipmentStatus[item.id];
    result.recentUsage = equipmentUsageLogs
      .filter(log => log.equipmentId === item.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }

  // Add stock info for materials/consumables
  if (['material', 'consumable', 'tool', 'safety'].includes(item.category)) {
    result.stockInfo = stockLevels[item.id];
  }

  return result;
}

// Get all items by category
export function getItemsByCategory(category: InventoryItem['category']): InventoryItem[] {
  return inventoryDatabase.filter(item => item.category === category);
}

// Search items by name or description
export function searchItems(query: string): InventoryItem[] {
  const lowerQuery = query.toLowerCase();
  return inventoryDatabase.filter(
    item =>
      item.name.toLowerCase().includes(lowerQuery) ||
      item.description.toLowerCase().includes(lowerQuery) ||
      item.brand?.toLowerCase().includes(lowerQuery) ||
      item.barcode.includes(query)
  );
}

// Get low stock items
export function getLowStockItems(): { item: InventoryItem; stock: typeof stockLevels[string] }[] {
  return inventoryDatabase
    .filter(item => {
      const stock = stockLevels[item.id];
      return stock && item.minStockLevel && stock.available <= item.minStockLevel;
    })
    .map(item => ({
      item,
      stock: stockLevels[item.id],
    }));
}

// Get checked out equipment
export function getCheckedOutEquipment(): { item: InventoryItem; status: typeof equipmentStatus[string] }[] {
  return inventoryDatabase
    .filter(item => item.category === 'equipment' && equipmentStatus[item.id]?.checkedOut)
    .map(item => ({
      item,
      status: equipmentStatus[item.id],
    }));
}
