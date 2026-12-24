'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Glasses, Loader2, LogIn } from 'lucide-react';
import { auth } from '@/lib/admin-api';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Only allow internal admin redirects (no open redirect via ?next=)
  const nextParam = params.get('next') || '';
  const next = nextParam.startsWith('/admin') && !nextParam.startsWith('/admin/login') ? nextParam : '/admin';

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await auth.login(email.trim(), password);
      router.replace(next);
    } catch (err) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-neutral-600">Email</span>
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input"
          placeholder="you@example.com"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-neutral-600">Password</span>
        <span className="relative block">
          <input
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input pr-11"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-ink"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
      </label>
      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div className="bg-grain absolute inset-0" />
        <div className="absolute -left-20 top-1/3 h-96 w-96 rounded-full bg-primary/40 blur-[120px]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-gold-300 ring-1 ring-gold-400/40">
            <Glasses className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow mb-4 text-gold-300 before:bg-gold-300">Admin panel</p>
            <h1 className="font-heading text-5xl font-light leading-tight text-white">
              Manage your store,
              <br />
              <em className="text-gold-200">beautifully.</em>
            </h1>
            <p className="mt-4 max-w-sm text-sm text-white/60">
              Products, appointments, enquiries and every page of your website — all in one place.
            </p>
          </div>
          <p className="text-xs text-white/40">Secure area · authorised staff only</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-cream px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="font-heading text-3xl text-ink">Welcome back</h2>
            <p className="mt-1 text-sm text-neutral-500">Sign in to continue to the admin panel.</p>
          </div>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
          <p className="mt-8 text-center text-xs text-neutral-400">
            <Link href="/" className="hover:text-ink">
              ← Back to website
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
