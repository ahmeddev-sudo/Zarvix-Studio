import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useSiteSettings, useStudio } from '../context/StudioContext';
import { SafeImage } from '../components/SafeImage';

export const AdminLoginPage: React.FC = () => {
  const { navigate, authToken, setAdminSession } = useStudio();
  const settings = useSiteSettings();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Login | ZARVIX STUDIO';
    if (authToken) {
      navigate('/admin');
    }
  }, [authToken, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as { token?: string; username?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Invalid username or password.');
        return;
      }
      setAdminSession(data.token, data.username || username.trim());
      navigate('/admin');
    } catch {
      setError('Network error during authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative z-10 flex min-h-[82vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-[#05080D]/92 p-7 shadow-[0_0_50px_rgba(0,140,255,0.14)] backdrop-blur-xl sm:p-9">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DCE5EF]/75 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#008CFF]" />
            <span>Back to Website</span>
          </button>
          <div className="h-9 w-9 overflow-hidden rounded-lg border border-[#008CFF]/35">
            <SafeImage
              src={settings?.logoUrl || '/assets/aistudio/logo_7e87c921.png'}
              alt="ZARVIX STUDIO"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#009DFF]">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>STUDIO ADMIN PORTAL</span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Sign In to ZARVIX CMS</h1>
          <p className="text-sm text-[#DCE5EF]/75">
            Enter your admin username and password to manage studio content, packages, UI kits, and inquiries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#020305] px-4 py-2.5 text-sm text-white placeholder-[#DCE5EF]/35 focus:border-[#008CFF] focus:outline-none focus:ring-1 focus:ring-[#008CFF]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#020305] px-4 py-2.5 text-sm text-white placeholder-[#DCE5EF]/35 focus:border-[#008CFF] focus:outline-none focus:ring-1 focus:ring-[#008CFF]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,140,255,0.35)] transition-colors hover:bg-[#009DFF] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    </main>
  );
};
