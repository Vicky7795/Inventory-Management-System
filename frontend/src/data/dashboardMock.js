/**
 * Placeholder / fallback datasets for Dashboard widgets where the backend
 * does not yet expose an API (e.g., month-over-month KPI trends, monthly/yearly
 * sales aggregation, or actual-vs-predicted demand comparison series).
 * Replace these cleanly once dedicated backend endpoints are added.
 */

export const KPI_TRENDS_PLACEHOLDER = {
  totalProducts: { change: '+8.2%', direction: 'up', label: 'vs last month' },
  totalStockUnits: { change: '+12.4%', direction: 'up', label: 'vs last month' },
  inventoryValue: { change: '+6.1%', direction: 'up', label: 'vs last month' },
  lowStockItems: { change: '-3.5%', direction: 'down', label: 'vs last month' },
};

export const SALES_OVERVIEW_PLACEHOLDER = {
  monthly: [
    { label: 'W1', sales: 148000 },
    { label: 'W2', sales: 172500 },
    { label: 'W3', sales: 164200 },
    { label: 'W4', sales: 215800 },
  ],
  yearly: [
    { label: 'Jan', sales: 420000 },
    { label: 'Feb', sales: 385000 },
    { label: 'Mar', sales: 465000 },
    { label: 'Apr', sales: 510000 },
    { label: 'May', sales: 492000 },
    { label: 'Jun', sales: 548000 },
    { label: 'Jul', sales: 576000 },
    { label: 'Aug', sales: 612000 },
    { label: 'Sep', sales: 589000 },
    { label: 'Oct', sales: 645000 },
    { label: 'Nov', sales: 690000 },
    { label: 'Dec', sales: 724000 },
  ],
};

export const DEMAND_CHART_PLACEHOLDER = [
  { label: 'Day 1', actual: 42, predicted: 45 },
  { label: 'Day 2', actual: 48, predicted: 47 },
  { label: 'Day 3', actual: 39, predicted: 44 },
  { label: 'Day 4', actual: 56, predicted: 52 },
  { label: 'Day 5', actual: 61, predicted: 58 },
  { label: 'Day 6', actual: 54, predicted: 60 },
  { label: 'Day 7', actual: 67, predicted: 65 },
];

export const RECENT_SALES_FALLBACK = [
  {
    id: 'mock-1',
    invoiceNumber: 'INV-1042',
    customerName: 'Apex Retail Mart',
    totalAmount: 28450,
    status: 'COMPLETED',
    createdAt: '2026-12-06T09:15:00',
  },
  {
    id: 'mock-2',
    invoiceNumber: 'INV-1041',
    customerName: 'Metro Pharmacy',
    totalAmount: 16900,
    status: 'COMPLETED',
    createdAt: '2026-12-05T17:40:00',
  },
  {
    id: 'mock-3',
    invoiceNumber: 'INV-1040',
    customerName: 'Walk-in Customer',
    totalAmount: 6450,
    status: 'COMPLETED',
    createdAt: '2026-12-05T14:10:00',
  },
];
