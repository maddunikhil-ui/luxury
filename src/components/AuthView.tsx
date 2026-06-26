import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Mail, Lock, User, ShieldCheck, Sparkles, RefreshCw } from 'lucide-react';

export const AuthView: React.FC = () => {
  const { login, register, error } = useApp();

  const [tab, setTab] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    if (tab === 'signin') {
      const ok = await login(email, password);
      if (!ok) setSubmitting(false);
    } else if (tab === 'signup') {
      const ok = await register(name, email, password);
      if (!ok) setSubmitting(false);
    } else {
      // Forgot Password simulation
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (res.ok) {
          setMessage(data.message);
        } else {
          setMessage(data.error);
        }
      } catch (err) {
        setMessage('Server unreachable.');
      }
      setSubmitting(false);
    }
  };

  const handleDemoUserLogin = async (role: 'customer' | 'admin') => {
    setSubmitting(true);
    const mockEmail = role === 'admin' ? 'admin@ecommerce.com' : 'customer@ecommerce.com';
    const mockPass = role === 'admin' ? 'admin123' : 'customer123';
    await login(mockEmail, mockPass);
    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-md my-12 px-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-xl ring-1 ring-black/5 space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-1">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white font-mono font-black text-lg mb-2">
            Z
          </span>
          <h2 className="text-xl font-extrabold tracking-tight text-gray-950">Zenith Gateway</h2>
          <p className="text-xs text-gray-400">Authenticating access to premium eCommerce workpieces</p>
        </div>

        {/* Auth Tabs */}
        {tab !== 'forgot' && (
          <div className="grid grid-cols-2 rounded-lg bg-gray-50 p-1 text-xs font-semibold text-gray-400">
            <button
              onClick={() => { setTab('signin'); setMessage(null); }}
              className={`rounded-md py-2.5 transition-all cursor-pointer ${tab === 'signin' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-700'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setTab('signup'); setMessage(null); }}
              className={`rounded-md py-2.5 transition-all cursor-pointer ${tab === 'signup' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-700'}`}
            >
              Register
            </button>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
          {tab === 'signup' && (
            <div className="space-y-1">
              <label className="block font-bold text-gray-500 uppercase">Your Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50/20 py-2.5 pl-9 pr-4 outline-none focus:border-gray-950 focus:bg-white"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block font-bold text-gray-500 uppercase">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. jane@example.com"
                className="w-full rounded-lg border border-gray-200 bg-gray-50/20 py-2.5 pl-9 pr-4 outline-none focus:border-gray-950 focus:bg-white"
              />
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          {tab !== 'forgot' && (
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block font-bold text-gray-500 uppercase">Password</label>
                {tab === 'signin' && (
                  <button 
                    type="button" 
                    onClick={() => setTab('forgot')}
                    className="font-bold text-gray-400 hover:text-gray-900 hover:underline text-[10px]"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50/20 py-2.5 pl-9 pr-4 outline-none focus:border-gray-950 focus:bg-white"
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
          )}

          {/* Feedback logs */}
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-red-600 font-semibold border border-red-100">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-lg bg-amber-50 p-3 text-amber-800 font-semibold border border-amber-100">
              {message}
            </div>
          )}

          {/* Main Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-gray-900 py-3 font-bold text-white hover:bg-gray-800 disabled:bg-gray-400 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {submitting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <span>{tab === 'signin' ? 'Sign In' : tab === 'signup' ? 'Create Account' : 'Reset Credentials'}</span>
            )}
          </button>
        </form>

        {/* Back option for Forgot Password */}
        {tab === 'forgot' && (
          <button 
            onClick={() => setTab('signin')} 
            className="w-full text-center text-xs text-gray-400 hover:text-gray-950 font-bold"
          >
            Return to Sign In
          </button>
        )}

        {/* Quick Access Demo Credentials section */}
        <div className="pt-6 border-t border-gray-100 space-y-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest justify-center">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span>Developer Sandbox Quick Access</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
            <button
              onClick={() => handleDemoUserLogin('customer')}
              className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-gray-700 hover:bg-gray-100 transition-all font-semibold flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-gray-900 font-sans font-bold">Demo Customer</span>
              <span className="text-[9px] text-gray-400">customer123</span>
            </button>
            <button
              onClick={() => handleDemoUserLogin('admin')}
              className="rounded-lg border border-gray-100 bg-amber-50/50 px-3 py-2 text-amber-900 hover:bg-amber-100/50 transition-all font-semibold flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-amber-950 font-sans font-bold flex items-center gap-0.5">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                <span>Demo Admin</span>
              </span>
              <span className="text-[9px] text-gray-400">admin123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
