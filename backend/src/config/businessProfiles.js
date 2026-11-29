/**
 * Multi-vertical business profiles allowing the platform to adapt
 * units, tracking rules, and defaults to any SME trade.
 */
export const BUSINESS_PROFILES = Object.freeze({
  kirana: {
    label: 'Kirana / Grocery Store',
    defaultUnits: ['kg', 'gm', 'litre', 'ml', 'packet', 'pcs', 'dozen'],
    expiryTrackingDefault: true,
    barcodePrimary: false,
    gstInvoiceDefault: false,
    expenseCategories: ['stock_purchase', 'rent', 'electricity', 'transport', 'misc'],
  },
  pharmacy: {
    label: 'Pharmacy / Medical Store',
    defaultUnits: ['strip', 'tablet', 'bottle', 'box', 'pcs', 'ml'],
    expiryTrackingDefault: true,
    barcodePrimary: true,
    gstInvoiceDefault: true,
    expenseCategories: ['medicine_purchase', 'rent', 'electricity', 'cold_storage', 'misc'],
  },
  retail: {
    label: 'General Retail Store',
    defaultUnits: ['pcs', 'box', 'pack', 'set', 'dozen'],
    expiryTrackingDefault: false,
    barcodePrimary: true,
    gstInvoiceDefault: true,
    expenseCategories: ['inventory', 'rent', 'electricity', 'marketing', 'misc'],
  },
  wholesale: {
    label: 'Wholesale & Distribution',
    defaultUnits: ['box', 'carton', 'kg', 'quintal', 'dozen', 'pcs'],
    expiryTrackingDefault: false,
    barcodePrimary: false,
    gstInvoiceDefault: true,
    expenseCategories: ['bulk_stock', 'warehouse_rent', 'freight', 'fuel', 'misc'],
  },
  apparel: {
    label: 'Apparel & Footwear',
    defaultUnits: ['pcs', 'pair', 'set', 'meter'],
    expiryTrackingDefault: false,
    barcodePrimary: true,
    gstInvoiceDefault: true,
    expenseCategories: ['garments', 'rent', 'electricity', 'alteration', 'misc'],
  },
  electronics: {
    label: 'Electronics & Mobile Shop',
    defaultUnits: ['pcs', 'box', 'set'],
    expiryTrackingDefault: false,
    barcodePrimary: true,
    gstInvoiceDefault: true,
    expenseCategories: ['stock', 'rent', 'electricity', 'repair_tools', 'misc'],
  },
  hardware: {
    label: 'Hardware & Building Materials',
    defaultUnits: ['pcs', 'kg', 'meter', 'feet', 'bag', 'box', 'litre'],
    expiryTrackingDefault: false,
    barcodePrimary: false,
    gstInvoiceDefault: true,
    expenseCategories: ['materials', 'godown_rent', 'transport', 'misc'],
  },
  services: {
    label: 'Service Business / Workshop / Salon',
    defaultUnits: ['service', 'hour', 'session', 'pcs'],
    expiryTrackingDefault: false,
    barcodePrimary: false,
    gstInvoiceDefault: false,
    expenseCategories: ['consumables', 'rent', 'electricity', 'tools', 'misc'],
  },
  general: {
    label: 'General Business',
    defaultUnits: ['pcs', 'kg', 'gm', 'litre', 'box', 'pack', 'service'],
    expiryTrackingDefault: false,
    barcodePrimary: false,
    gstInvoiceDefault: false,
    expenseCategories: ['purchases', 'rent', 'electricity', 'transport', 'misc'],
  },
});

export function getBusinessProfile(businessType) {
  return BUSINESS_PROFILES[businessType] || BUSINESS_PROFILES.general;
}
