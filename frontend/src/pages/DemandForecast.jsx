import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { LineChart, Calendar, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const DemandForecast = () => {
  const [forecasts, setForecasts] = useState([]);
  const [healthScores, setHealthScores] = useState([]);
  const [periodDays, setPeriodDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [selectedForecast, setSelectedForecast] = useState(null);

  useEffect(() => {
    fetchForecastData();
  }, [periodDays]);

  const fetchForecastData = async () => {
    try {
      setLoading(true);
      const [foreRes, healthRes] = await Promise.all([
        api.get(`/forecast?days=${periodDays}`),
        api.get('/forecast/health'),
      ]);
      setForecasts(foreRes.data || []);
      setHealthScores(healthRes.data || []);
      if (foreRes.data?.length > 0) {
        setSelectedForecast(foreRes.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProductHealth = (productId) => {
    return healthScores.find((h) => h.productId === productId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Demand Forecasting & Reorder Intelligence</h1>
          <p className="text-xs text-slate-500 mt-1">Predictive stockout dates, daily sales velocity, and smart reorder engine</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700">Forecast Horizon:</label>
          <select
            value={periodDays}
            onChange={(e) => setPeriodDays(Number(e.target.value))}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-xs font-semibold bg-white"
          >
            <option value={7}>7-Day Forecast</option>
            <option value={30}>30-Day Forecast</option>
            <option value={90}>90-Day Forecast</option>
          </select>
        </div>
      </div>

      {/* Forecast Detail Projection Chart */}
      {selectedForecast && (
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <LineChart className="w-5 h-5 text-sky-600" /> Projected Stock Trajectory: {selectedForecast.productName}
              </h3>
              <Badge variant="info">SKU: {selectedForecast.sku}</Badge>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ReLineChart data={selectedForecast.dailyChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip />
                  <Line type="monotone" dataKey="projectedStock" name="Projected Stock" stroke="#0284c7" strokeWidth={2} dot={false} />
                </ReLineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 flex flex-col justify-between text-xs space-y-3">
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-2">{selectedForecast.productName} Analysis</h4>
              <div className="p-2.5 bg-white rounded border border-slate-200 text-sky-900 font-medium mb-3">
                {selectedForecast.recommendation}
              </div>
              <div className="space-y-1.5 text-slate-600">
                <div className="flex justify-between">
                  <span>Current Physical Stock:</span>
                  <span className="font-bold text-slate-900">{selectedForecast.currentStock} units</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Daily Sales Velocity:</span>
                  <span className="font-bold text-slate-900">{selectedForecast.avgDailyDemand} / day</span>
                </div>
                <div className="flex justify-between">
                  <span>Predicted {periodDays}-Day Demand:</span>
                  <span className="font-bold text-slate-900">{selectedForecast.predictedDemand} units</span>
                </div>
                <div className="flex justify-between">
                  <span>Expected Stockout Date:</span>
                  <span className="font-bold text-rose-600">{selectedForecast.expectedStockoutDate || 'No Risk'}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <div className="text-[11px] text-slate-500">Recommended Order Quantity</div>
              <div className="text-xl font-extrabold text-emerald-600">{selectedForecast.recommendedOrderQuantity} units</div>
            </div>
          </div>
        </div>
      )}

      {/* Products Forecast Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3 text-right">Current Stock</th>
                <th className="p-3 text-right">Daily Demand</th>
                <th className="p-3 text-right">Predicted Demand</th>
                <th className="p-3 text-right">Stockout Date</th>
                <th className="p-3 text-right">Reorder Qty</th>
                <th className="p-3 text-center">Health Score</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecasts.map((f) => {
                const health = getProductHealth(f.productId);
                return (
                  <tr key={f.productId} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-800">
                      <div>{f.productName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">SKU: {f.sku}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-slate-900">{f.currentStock}</td>
                    <td className="p-3 text-right font-medium text-slate-700">{f.avgDailyDemand}</td>
                    <td className="p-3 text-right text-slate-700">{f.predictedDemand}</td>
                    <td className="p-3 text-right font-bold text-rose-600">{f.expectedStockoutDate || 'N/A'}</td>
                    <td className="p-3 text-right font-bold text-emerald-600">{f.recommendedOrderQuantity}</td>
                    <td className="p-3 text-center">
                      {health ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          health.score >= 80 ? 'bg-emerald-100 text-emerald-800' : health.score >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {health.score}/100
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedForecast(f)}
                        className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded text-[11px] font-semibold"
                      >
                        Chart View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
