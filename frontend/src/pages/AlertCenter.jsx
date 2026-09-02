import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { Bell, CheckCircle, Filter, AlertTriangle, ShieldAlert } from 'lucide-react';

export const AlertCenter = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/alerts');
      setAlerts(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveAlert = async (id) => {
    try {
      await api.patch(`/alerts/${id}/resolve`);
      fetchAlerts();
    } catch (err) {
      alert(err.message || 'Failed to resolve alert');
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    const matchSev = !severityFilter || a.severity === severityFilter;
    const matchStatus = !statusFilter || a.status === statusFilter;
    return matchSev && matchStatus;
  });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'danger';
      case 'HIGH': return 'danger';
      case 'MEDIUM': return 'warning';
      default: return 'info';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Alert Center</h1>
          <p className="text-xs text-slate-500 mt-1">Automated inventory warnings, out-of-stock events, and expiry risks</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold bg-white"
          >
            <option value="ACTIVE">Active Alerts Only</option>
            <option value="RESOLVED">Resolved Alerts Only</option>
            <option value="">All Statuses</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold bg-white"
          >
            <option value="">All Severities</option>
            <option value="CRITICAL">Critical Severity</option>
            <option value="HIGH">High Severity</option>
            <option value="MEDIUM">Medium Severity</option>
            <option value="LOW">Low Severity</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Created At</th>
                <th className="p-3">Alert Type</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">Message</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlerts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-500 font-mono">{a.createdAt?.replace('T', ' ').substring(0, 16)}</td>
                  <td className="p-3 font-semibold text-slate-800">{a.type}</td>
                  <td className="p-3">
                    <Badge variant={getSeverityBadge(a.severity)}>{a.severity}</Badge>
                  </td>
                  <td className="p-3 font-medium text-slate-900">{a.product?.name || 'N/A'}</td>
                  <td className="p-3 text-slate-700 max-w-xs truncate">{a.message}</td>
                  <td className="p-3 text-center">
                    <Badge variant={a.status === 'ACTIVE' ? 'warning' : 'default'}>{a.status}</Badge>
                  </td>
                  <td className="p-3 text-center">
                    {a.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleResolveAlert(a.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center gap-1 mx-auto"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
