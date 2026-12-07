import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';

const isDevMode =
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') ||
  import.meta.env.DEV;

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@stocksense.com' },
  { label: 'Manager', email: 'manager@stocksense.com' },
  { label: 'Sales', email: 'sales@stocksense.com' },
  { label: 'Warehouse', email: 'warehouse@stocksense.com' },
];

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@stocksense.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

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

  return (
    <AuthSplitLayout>
      <div className="bg-white lg:border lg:border-[#E2E8F0] lg:rounded-xl lg:p-8 lg:shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Welcome back
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            Sign in to your StockSense account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              autoComplete="username"
              className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-colors"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#0F172A] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full h-10 pl-3 pr-10 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#64748B]/70 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#64748B] hover:text-[#0F172A] transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Inline Error */}
          {error && (
            <p role="alert" className="text-xs font-medium text-[#DC2626]">
              {error}
            </p>
          )}

          {/* Remember me + Forgot password */}
          <div className="flex items-center justify-between pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-[#64748B] select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#E2E8F0] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotNotice((prev) => !prev)}
              className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
            >
              Forgot password?
            </button>
          </div>

          {forgotNotice && (
            <p className="text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
              Please contact your StockSense administrator to reset your password.
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </button>
        </form>

        {/* Register link */}
        <p className="mt-6 text-center text-sm text-[#64748B]">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
          >
            Register
          </Link>
        </p>

        {/* Dev-only collapsible demo credentials */}
        {isDevMode && (
          <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setShowDemo((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              <span>Demo credentials</span>
              {showDemo ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showDemo && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleQuickLogin(acc.email)}
                    className="px-2.5 py-1 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-lg transition-colors"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AuthSplitLayout>
  );
};

export default Login;
