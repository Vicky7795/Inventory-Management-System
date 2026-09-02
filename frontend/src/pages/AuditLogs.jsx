import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { ShieldCheck, Search } from 'lucide-react';

export const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs');
      setLogs(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(
    (l) =>
      l.action?.toLowerCase().includes(search.toLowerCase()) ||
      l.entityType?.toLowerCase().includes(search.toLowerCase()) ||
      l.userName?.toLowerCase().includes(search.toLowerCase()) ||
      l.newValue?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Security Audit Log</h1>
        <p className="text-xs text-slate-500 mt-1">Immutable change history, user operations, and data modifications</p>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search Action, User, Entity, or Details..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-sm focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">User</th>
                <th className="p-3">Action</th>
                <th className="p-3">Entity Type</th>
                <th className="p-3">Entity ID</th>
                <th className="p-3">Old Value</th>
                <th className="p-3">New Value / Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-500 font-mono">{l.timestamp?.replace('T', ' ').substring(0, 19)}</td>
                  <td className="p-3 font-semibold text-slate-900">{l.userName || 'SYSTEM'}</td>
                  <td className="p-3 font-mono text-sky-700 font-bold">{l.action}</td>
                  <td className="p-3 font-medium text-slate-700">{l.entityType}</td>
                  <td className="p-3 font-mono text-slate-500">#{l.entityId || 'N/A'}</td>
                  <td className="p-3 text-slate-500 font-mono">{l.oldValue || '—'}</td>
                  <td className="p-3 text-slate-800 font-mono">{l.newValue || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
