import React, { useState } from 'react';
import api from '../api/axios';
import { FileText, Download, Printer, Table, Code } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { formatINR } from '../utils/formatters';

export const Reports = () => {
  const [selectedReportType, setSelectedReportType] = useState('inventory');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'json'

  const reportTypes = [
    { id: 'inventory', name: '1. Inventory Status Report', endpoint: '/reports/inventory' },
    { id: 'sales', name: '2. Sales Ledger Report', endpoint: '/reports/sales' },
    { id: 'purchases', name: '3. Purchase Orders Report', endpoint: '/reports/purchases' },
    { id: 'movements', name: '4. Stock Movement Audit Report', endpoint: '/reports/movements' },
    { id: 'low-stock', name: '5. Low Stock & Out of Stock Report', endpoint: '/reports/low-stock' },
    { id: 'expiry', name: '6. Expiring Products Report (90 Days)', endpoint: '/reports/expiry' },
    { id: 'suppliers', name: '7. Supplier Performance Report', endpoint: '/reports/suppliers' },
    { id: 'valuation', name: '8. Inventory Asset Valuation Report', endpoint: '/reports/valuation' },
    { id: 'fast-moving', name: '9. Fast Moving High Demand Report', endpoint: '/reports/fast-moving' },
    { id: 'slow-moving', name: '10. Slow Moving & Dead Stock Report', endpoint: '/reports/slow-moving' },
  ];

  const handleGenerateReport = async (endpoint) => {
    try {
      setLoading(true);
      const res = await api.get(endpoint);
      setReportData(res.data);
    } catch (err) {
      alert(err.message || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!reportData) return;
    const jsonStr = JSON.stringify(reportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedReportType}_report_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const getReportList = () => {
    if (!reportData) return [];
    if (Array.isArray(reportData.items)) return reportData.items;
    if (Array.isArray(reportData.sales)) return reportData.sales;
    if (Array.isArray(reportData.purchaseOrders)) return reportData.purchaseOrders;
    if (Array.isArray(reportData.movements)) return reportData.movements;
    if (Array.isArray(reportData.products)) return reportData.products;
    if (Array.isArray(reportData.suppliers)) return reportData.suppliers;
    if (Array.isArray(reportData.valuationBreakdown)) return reportData.valuationBreakdown;
    if (Array.isArray(reportData.topProducts)) return reportData.topProducts;
    return [];
  };

  const getSummaryMetrics = () => {
    if (!reportData) return [];
    const keys = Object.keys(reportData).filter(
      (k) => !['items', 'sales', 'purchaseOrders', 'movements', 'products', 'suppliers', 'valuationBreakdown', 'topProducts', 'reportName', 'generatedAt'].includes(k)
    );
    return keys.map((k) => ({
      label: k.replace(/([A-Z])/g, ' $1').toUpperCase(),
      value: (typeof reportData[k] === 'number' && (k.toLowerCase().includes('value') || k.toLowerCase().includes('revenue') || k.toLowerCase().includes('spend')))
        ? formatINR(reportData[k])
        : String(reportData[k]),
    }));
  };

  const renderTableCellValue = (val, key) => {
    if (val === null || val === undefined) return '-';
    if (typeof val === 'boolean') return val ? 'Yes' : 'No';
    if (typeof val === 'object') {
      if (val.name) return val.name;
      if (val.sku) return `${val.sku} - ${val.name || ''}`;
      return JSON.stringify(val);
    }
    if (typeof val === 'number') {
      if (key.toLowerCase().includes('price') || key.toLowerCase().includes('amount') || key.toLowerCase().includes('value') || key.toLowerCase().includes('revenue') || key.toLowerCase().includes('valuation')) {
        return formatINR(val);
      }
    }
    return String(val);
  };

  const listData = getReportList();
  const summaryMetrics = getSummaryMetrics();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Business Intelligence Reports</h1>
          <p className="text-xs text-slate-500 mt-1">10 comprehensive ERP reports with formatted tables and data export</p>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
        {reportTypes.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              setSelectedReportType(r.id);
              handleGenerateReport(r.endpoint);
            }}
            className={`p-3 rounded-lg border text-left text-xs font-semibold transition-all ${
              selectedReportType === r.id
                ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-500'
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>

      {/* Report View Panel */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {reportData?.reportName || 'Select a report from above to generate'}
            </h3>
            {reportData?.generatedAt && (
              <p className="text-xs text-slate-500 mt-0.5">Generated on: {reportData.generatedAt}</p>
            )}
          </div>

          {reportData && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-slate-100 p-1 rounded-md">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1 transition-colors ${
                    viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Table className="w-3.5 h-3.5" /> Table View
                </button>
                <button
                  onClick={() => setViewMode('json')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md flex items-center gap-1 transition-colors ${
                    viewMode === 'json' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" /> JSON View
                </button>
              </div>

              <button
                onClick={handleExportCSV}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Export Data
              </button>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Report
              </button>
            </div>
          )}
        </div>

        {/* Summary Metrics Grid */}
        {summaryMetrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
            {summaryMetrics.map((m, idx) => (
              <div key={idx}>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{m.label}</div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-slate-500 text-xs font-medium">Generating real-time business report...</div>
        ) : reportData ? (
          viewMode === 'table' ? (
            listData.length > 0 ? (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      {Object.keys(listData[0]).map((colKey) => (
                        <th key={colKey} className="p-3">
                          {colKey.replace(/([A-Z])/g, ' $1').toUpperCase()}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {listData.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50">
                        {Object.keys(listData[0]).map((colKey) => (
                          <td key={colKey} className="p-3 text-slate-800 font-medium">
                            {colKey.toLowerCase() === 'status' ? (
                              <Badge variant={row[colKey] === 'OUT_OF_STOCK' || row[colKey] === 'CANCELLED' ? 'danger' : row[colKey] === 'LOW_STOCK' ? 'warning' : 'success'}>
                                {String(row[colKey])}
                              </Badge>
                            ) : (
                              renderTableCellValue(row[colKey], colKey)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">No records found for this report.</div>
            )
          ) : (
            <div className="overflow-x-auto">
              <pre className="bg-slate-900 text-sky-400 p-4 rounded-md text-xs font-mono overflow-x-auto max-h-[500px]">
                {JSON.stringify(reportData, null, 2)}
              </pre>
            </div>
          )
        ) : (
          <div className="py-12 text-center text-slate-400 text-xs">Click any of the 10 report tabs above to generate a report.</div>
        )}
      </div>
    </div>
  );
};
