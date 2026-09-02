import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { Badge } from '../components/common/Badge';
import { Warehouse, Plus, MapPin, User, Layers } from 'lucide-react';

export const Warehouses = () => {
  const { isManager, isWarehouse } = useAuth();
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isWhModalOpen, setIsWhModalOpen] = useState(false);
  const [isLocModalOpen, setIsLocModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [locations, setLocations] = useState([]);

  const [whForm, setWhForm] = useState({ name: '', location: '', manager: '', status: 'ACTIVE' });
  const [locForm, setLocForm] = useState({ rack: 'A', shelf: '1', bin: '01' });

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/warehouses');
      setWarehouses(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWarehouse = async (e) => {
    e.preventDefault();
    try {
      await api.post('/warehouses', whForm);
      setIsWhModalOpen(false);
      fetchWarehouses();
    } catch (err) {
      alert(err.message || 'Failed to create warehouse');
    }
  };

  const handleOpenLocations = async (wh) => {
    setSelectedWarehouse(wh);
    try {
      const res = await api.get(`/warehouses/${wh.id}/locations`);
      setLocations(res.data || []);
      setIsLocModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateLocation = async (e) => {
    e.preventDefault();
    if (!selectedWarehouse) return;
    try {
      await api.post(`/warehouses/${selectedWarehouse.id}/locations`, locForm);
      const res = await api.get(`/warehouses/${selectedWarehouse.id}/locations`);
      setLocations(res.data || []);
      setLocForm({ rack: 'A', shelf: '1', bin: '01' });
    } catch (err) {
      alert(err.message || 'Failed to create location');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Warehouse Management</h1>
          <p className="text-xs text-slate-500 mt-1">Fulfillment centers, storage facilities, and rack/shelf/bin binning</p>
        </div>
        {isManager && (
          <button
            onClick={() => {
              setWhForm({ name: '', location: '', manager: '', status: 'ACTIVE' });
              setIsWhModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm rounded-md transition-colors shadow-xs self-start"
          >
            <Plus className="w-4 h-4" /> Add Warehouse
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {warehouses.map((w) => (
          <div key={w.id} className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
                    <Warehouse className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{w.name}</h3>
                    <Badge variant={w.status === 'ACTIVE' ? 'success' : 'default'}>{w.status}</Badge>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> <span>{w.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" /> <span>Manager: {w.manager || 'Unassigned'}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => handleOpenLocations(w)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-semibold flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5" /> Manage Racks & Bins
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Warehouse Modal */}
      <Modal isOpen={isWhModalOpen} onClose={() => setIsWhModalOpen(false)} title="Create New Warehouse">
        <form onSubmit={handleCreateWarehouse} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Warehouse Name *</label>
            <input
              type="text"
              required
              value={whForm.name}
              onChange={(e) => setWhForm({ ...whForm, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Location Address *</label>
            <input
              type="text"
              required
              value={whForm.location}
              onChange={(e) => setWhForm({ ...whForm, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Manager Name</label>
            <input
              type="text"
              value={whForm.manager}
              onChange={(e) => setWhForm({ ...whForm, manager: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsWhModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md font-semibold">
              Save Warehouse
            </button>
          </div>
        </form>
      </Modal>

      {/* Rack & Bin Locations Modal */}
      <Modal isOpen={isLocModalOpen} onClose={() => setIsLocModalOpen(false)} title={`Locations - ${selectedWarehouse?.name}`}>
        <div className="space-y-4 text-xs">
          {isWarehouse && (
            <form onSubmit={handleCreateLocation} className="p-3 bg-slate-50 rounded-md border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800">Add Storage Location</h4>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Rack (e.g. A)"
                  required
                  value={locForm.rack}
                  onChange={(e) => setLocForm({ ...locForm, rack: e.target.value })}
                  className="px-2 py-1.5 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Shelf (e.g. 1)"
                  required
                  value={locForm.shelf}
                  onChange={(e) => setLocForm({ ...locForm, shelf: e.target.value })}
                  className="px-2 py-1.5 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Bin (e.g. 05)"
                  required
                  value={locForm.bin}
                  onChange={(e) => setLocForm({ ...locForm, bin: e.target.value })}
                  className="px-2 py-1.5 border border-slate-300 rounded-md"
                />
              </div>
              <button type="submit" className="w-full py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded font-semibold">
                + Add Bin Location
              </button>
            </form>
          )}

          <div className="divide-y divide-slate-100 max-h-[250px] overflow-y-auto">
            {locations.length === 0 ? (
              <div className="text-slate-400 py-4 text-center">No rack/bin locations defined yet.</div>
            ) : (
              locations.map((loc) => (
                <div key={loc.id} className="py-2 flex justify-between items-center">
                  <span className="font-semibold text-slate-800">{loc.formattedLocation}</span>
                  <Badge variant="info">ID: #{loc.id}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
