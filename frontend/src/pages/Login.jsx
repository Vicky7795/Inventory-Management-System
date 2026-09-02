import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Boxes,
  TrendingUp,
  Bell,
  Warehouse,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Cloud,
  Zap,
  User,
  Users,
  ShoppingCart,
  Building
} from 'lucide-react';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@stocksense.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  const features = [
    {
      icon: Boxes,
      title: 'Real-time Stock Tracking',
      desc: 'Track every item in real-time',
      bg: 'bg-blue-500/10 text-blue-600',
    },
    {
      icon: TrendingUp,
      title: 'Demand Prediction',
      desc: 'AI powered demand forecasting',
      bg: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      icon: Bell,
      title: 'Smart Alerts',
      desc: 'Low stock, expiry & PO alerts',
      bg: 'bg-purple-500/10 text-purple-600',
    },
    {
      icon: Warehouse,
      title: 'Multi-Warehouse Management',
      desc: 'Manage multiple locations easily',
      bg: 'bg-orange-500/10 text-orange-600',
    },
    {
      icon: FileText,
      title: 'Advanced Reports',
      desc: 'Detailed insights & business reports',
      bg: 'bg-rose-500/10 text-rose-600',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Access',
      desc: 'Role-based access & data security',
      bg: 'bg-teal-500/10 text-teal-600',
    },
  ];

  const roles = [
    {
      title: 'Admin',
      desc: 'Full System Access',
      email: 'admin@stocksense.com',
      icon: User,
      bgColor: 'bg-white/80 hover:bg-white',
      borderColor: 'border-blue-200/70',
      iconBg: 'bg-blue-600 text-white',
      titleColor: 'text-slate-900',
      arrowColor: 'text-blue-600',
    },
    {
      title: 'Inventory Manager',
      desc: 'Stock & PO Management',
      email: 'manager@stocksense.com',
      icon: Boxes,
      bgColor: 'bg-white/80 hover:bg-white',
      borderColor: 'border-emerald-200/70',
      iconBg: 'bg-emerald-600 text-white',
      titleColor: 'text-slate-900',
      arrowColor: 'text-emerald-600',
    },
    {
      title: 'Sales Staff',
      desc: 'POS Sales Access',
      email: 'sales@stocksense.com',
      icon: ShoppingCart,
      bgColor: 'bg-white/80 hover:bg-white',
      borderColor: 'border-purple-200/70',
      iconBg: 'bg-purple-600 text-white',
      titleColor: 'text-slate-900',
      arrowColor: 'text-purple-600',
    },
    {
      title: 'Warehouse Staff',
      desc: 'Receive & Transfers',
      email: 'warehouse@stocksense.com',
      icon: Building,
      bgColor: 'bg-white/80 hover:bg-white',
      borderColor: 'border-amber-200/70',
      iconBg: 'bg-amber-600 text-white',
      titleColor: 'text-slate-900',
      arrowColor: 'text-amber-600',
    },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#f4f8fc] via-[#eaf2fa] to-[#dce8f5] text-slate-800 font-sans selection:bg-blue-600 selection:text-white p-6 sm:p-10 lg:p-14 flex items-center justify-center relative overflow-x-hidden">
      
      {/* Background Dot Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.06] pointer-events-none" />

      {/* ========================================================================= */}
      {/* DIRECT DASHBOARD GRID (NO CARD CONTAINER)                                 */}
      {/* ========================================================================= */}
      <div className="w-full max-w-[1400px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10 my-auto">
        
        {/* ========================================================================= */}
        {/* LEFT DASHBOARD TELEMETRY SECTION (~58% width)                             */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6 text-left">
          
          {/* Brand Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-md shadow-blue-600/30">
                S
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">StockSense</span>
                <span className="text-2xl sm:text-3xl font-black text-blue-600">ERP</span>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-200/80 text-blue-700 text-xs sm:text-sm font-bold tracking-wide shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Smart Inventory, Smarter Business</span>
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Smart Inventory. <br />
              Better Decisions. <br />
              <span className="text-blue-600">Stronger Business.</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl font-medium">
              Complete Inventory Management & Demand Prediction System
            </p>
          </div>

          {/* Monitor Dashboard Display */}
          <div className="relative pt-1 pb-2">
            <div className="bg-slate-900 p-2.5 sm:p-3 rounded-2xl shadow-xl border border-slate-700/60 w-full transform hover:scale-[1.005] transition-transform duration-300">
              
              {/* Monitor Screen Frame */}
              <div className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-inner">
                
                {/* Top Window Bar */}
                <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">StockSense ERP - Live Telemetry</div>
                  <div className="w-6" />
                </div>

                {/* Dashboard Content */}
                <div className="p-3.5 bg-slate-50 grid grid-cols-12 gap-3 text-left">
                  
                  {/* Left Mini Sidebar */}
                  <div className="col-span-3 bg-slate-900 text-slate-300 p-2.5 rounded-xl space-y-1.5 text-[10px] font-semibold hidden sm:block">
                    <div className="flex items-center gap-1.5 text-white font-bold mb-2 pb-1 border-b border-slate-800">
                      <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[9px] font-black">S</div>
                      <span>StockSense</span>
                    </div>
                    <div className="bg-blue-600 text-white px-2 py-1 rounded flex items-center gap-1.5 font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      <span>Dashboard</span>
                    </div>
                    <div className="px-2 py-0.5 text-slate-400">Products</div>
                    <div className="px-2 py-0.5 text-slate-400">Sales</div>
                    <div className="px-2 py-0.5 text-slate-400">Purchases</div>
                    <div className="px-2 py-0.5 text-slate-400">Inventory</div>
                    <div className="px-2 py-0.5 text-slate-400">Reports</div>
                    <div className="px-2 py-0.5 text-slate-400">Alerts</div>
                  </div>

                  {/* Main Dashboard Panel */}
                  <div className="col-span-12 sm:col-span-9 space-y-2.5">
                    
                    {/* 3 Metric Cards */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white p-2 rounded-lg border border-slate-200/90 shadow-2xs">
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Total Products</div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">2,458</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-200/90 shadow-2xs">
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Total Stock</div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">18,934</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-slate-200/90 shadow-2xs">
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Inventory Value</div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">₹24,58,390</div>
                      </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-5 gap-2">
                      {/* Sales Overview Line Chart SVG */}
                      <div className="col-span-3 bg-white p-2.5 rounded-lg border border-slate-200/90 shadow-2xs">
                        <div className="text-[9px] font-bold text-slate-800 mb-1 flex items-center justify-between">
                          <span>Sales Overview</span>
                          <span className="text-[8px] text-blue-600 font-semibold">Live</span>
                        </div>
                        <div className="h-14 w-full pt-1">
                          <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                            <defs>
                              <linearGradient id="chartGradDirect" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                              </linearGradient>
                            </defs>
                            <path d="M0,35 Q15,30 30,22 T60,25 T80,10 T100,5 L100,40 L0,40 Z" fill="url(#chartGradDirect)" />
                            <path d="M0,35 Q15,30 30,22 T60,25 T80,10 T100,5" fill="none" stroke="#3b82f6" strokeWidth="2" />
                            <circle cx="100" cy="5" r="2" fill="#2563eb" />
                          </svg>
                        </div>
                        <div className="flex justify-between text-[8px] text-slate-400 mt-0.5 font-mono">
                          <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                        </div>
                      </div>

                      {/* Top Categories Donut Chart */}
                      <div className="col-span-2 bg-white p-2.5 rounded-lg border border-slate-200/90 shadow-2xs flex flex-col justify-between">
                        <div className="text-[9px] font-bold text-slate-800">Top Categories</div>
                        <div className="flex items-center gap-1.5 my-auto">
                          <div className="w-9 h-9 shrink-0 relative">
                            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                              <path strokeDasharray="40 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3b82f6" strokeWidth="6" />
                              <path strokeDasharray="30 100" strokeDashoffset="-40" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#38bdf8" strokeWidth="6" />
                              <path strokeDasharray="30 100" strokeDashoffset="-70" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#0ea5e9" strokeWidth="6" />
                            </svg>
                          </div>
                          <div className="text-[8px] space-y-0.5 text-slate-600 font-medium">
                            <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-blue-500 inline-block" /> Electronics</div>
                            <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-sky-400 inline-block" /> Accessories</div>
                            <div className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-sky-600 inline-block" /> Stationery</div>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* Stand Base */}
            <div className="w-28 h-3 bg-gradient-to-b from-slate-700 to-slate-900 rounded-b-lg mx-auto shadow-md" />
            <div className="w-36 h-1.5 bg-slate-800 rounded-full mx-auto shadow-md" />
          </div>

          {/* 6 Feature Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/80 backdrop-blur-xs border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-blue-300 transition-all flex items-center gap-3 text-left"
                >
                  <div className={`p-2 rounded-lg ${f.bg} shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{f.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-snug font-medium">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Dark Navy Footer Banner */}
          <div className="bg-[#0a2540] text-white rounded-xl p-4 shadow-lg border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">100% Secure</div>
                <div className="text-[10px] text-slate-300 font-medium">Your data is safe with us</div>
              </div>
            </div>

            <div className="hidden sm:block w-px h-6 bg-slate-700/60" />

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teal-600/30 border border-teal-400/40 flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Cloud Ready</div>
                <div className="text-[10px] text-slate-300 font-medium">Access anytime, anywhere</div>
              </div>
            </div>

            <div className="hidden sm:block w-px h-6 bg-slate-700/60" />

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-600/30 border border-amber-400/40 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Fast & Reliable</div>
                <div className="text-[10px] text-slate-300 font-medium">Built for speed & performance</div>
              </div>
            </div>
          </div>

          <div className="text-left text-xs text-slate-500 font-medium">
            © 2025 StockSense ERP. All rights reserved.
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT SECTION - LOGIN INPUTS DIRECTLY ON DASHBOARD (NO CARD BOX)          */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-6 text-left px-2 sm:px-6">
          
          {/* Welcome Header directly on canvas */}
          <div className="space-y-2">
            <div className="w-13 h-13 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-md shadow-blue-600/30">
              S
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">
                Welcome <span className="text-blue-600">Back!</span>
              </h2>
              <p className="text-sm font-medium text-slate-600 mt-1">
                Sign in to continue to StockSense ERP
              </p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form directly on canvas */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@stocksense.com"
                  autoComplete="username"
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400 shadow-2xs"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => alert('Forgot password? Please contact your system administrator to reset credentials.')}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full h-11 pl-10 pr-10 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-slate-400 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                <span>Remember Me</span>
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-blue-600/30 active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <User className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative pt-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300/80" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="px-3 font-bold tracking-wider text-slate-500 bg-[#ebf3fa]">
                or
              </span>
            </div>
          </div>

          {/* Quick Access by Role */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Quick Access by Role</span>
            </div>

            {/* 4 Role Buttons directly on dashboard */}
            <div className="grid grid-cols-2 gap-2.5">
              {roles.map((r, idx) => {
                const RoleIcon = r.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickLogin(r.email)}
                    className={`p-3 rounded-xl border transition-all text-left group flex items-start justify-between gap-1.5 ${r.bgColor} ${r.borderColor} hover:shadow-xs hover:scale-[1.01]`}
                  >
                    <div className="flex items-start gap-2">
                      <div className={`p-1.5 rounded-lg shrink-0 ${r.iconBg} mt-0.5`}>
                        <RoleIcon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className={`text-xs font-bold leading-tight ${r.titleColor}`}>{r.title}</div>
                        <div className="text-[10px] text-slate-500 font-medium leading-tight mt-0.5">{r.desc}</div>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${r.arrowColor}`} />
                  </button>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Login;
