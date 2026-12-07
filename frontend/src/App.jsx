import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ProductList } from './pages/ProductList';
import { ProductDetails } from './pages/ProductDetails';
import { InventoryList } from './pages/InventoryList';
import { StockMovements } from './pages/StockMovements';
import { POSSales } from './pages/POSSales';
import { SalesHistory } from './pages/SalesHistory';
import { PurchaseOrders } from './pages/PurchaseOrders';
import { Suppliers } from './pages/Suppliers';
import { Warehouses } from './pages/Warehouses';
import { StockTransfer } from './pages/StockTransfer';
import { DemandForecast } from './pages/DemandForecast';
import { AlertCenter } from './pages/AlertCenter';
import { Reports } from './pages/Reports';
import { UserManagement } from './pages/UserManagement';
import { AuditLogs } from './pages/AuditLogs';

export const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes inside MainLayout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/products/:id" element={<ProductDetails />} />

              {/* POS Sales & Sales History */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF']} />}>
                <Route path="/pos" element={<POSSales />} />
                <Route path="/sales-history" element={<SalesHistory />} />
              </Route>

              {/* Inventory, Movements & Transfers */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF']} />}>
                <Route path="/inventory" element={<InventoryList />} />
                <Route path="/movements" element={<StockMovements />} />
                <Route path="/transfers" element={<StockTransfer />} />
                <Route path="/purchases" element={<PurchaseOrders />} />
                <Route path="/warehouses" element={<Warehouses />} />
              </Route>

              {/* Suppliers & Forecasts */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'INVENTORY_MANAGER']} />}>
                <Route path="/suppliers" element={<Suppliers />} />
                <Route path="/forecast" element={<DemandForecast />} />
                <Route path="/reports" element={<Reports />} />
              </Route>

              <Route path="/alerts" element={<AlertCenter />} />

              {/* Admin Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/users" element={<UserManagement />} />
                <Route path="/audit-logs" element={<AuditLogs />} />
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
