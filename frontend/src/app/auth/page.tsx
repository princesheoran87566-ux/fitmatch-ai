'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, KeyRound, User, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { TiltCard } from '@/components/effects/TiltCard';
import { MagneticButton } from '@/components/effects/MagneticButton';

type Mode = 'login' | 'register' | 'otp' | 'forgot';

export default function AuthPage() {
  const router = useRouter();
  const { login, register, googleLogin, otpLogin } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alex@fitmatch.ai');
  const [password, setPassword] = useState('DemoFit@2026!');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        router.push('/dashboard');
      } else if (mode === 'register') {
        await register(name || 'New Member', email, password);
        router.push('/profile');
      } else if (mode === 'otp') {
        if (!otpSent) {
          setOtpSent(true);
          setOtp('482910');
        } else {
          await otpLogin(email, otp);
          router.push('/dashboard');
        }
      } else if (mode === 'forgot') {
        setResetSent(true);
      }
    } catch (err) {
      setError((err as Error).message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <TiltCard maxTilt={3.5} className="w-full rounded-[28px] p-7 sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-ivory">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-3xl tracking-tight text-ink">
              {mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create account' : mode === 'otp' ? 'One-Time Passcode' : 'Reset password'}
            </h1>
            <p className="mt-1 text-xs text-muted">
              Sync your measurements, virtual wardrobe &amp; AI fit history.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-4 gap-1 rounded-xl bg-surface/80 p-1">
            {([['login', 'Sign in'], ['register', 'Sign up'], ['otp', 'OTP'], ['forgot', 'Reset']] as Array<[Mode, string]>).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(''); setResetSent(false); setOtpSent(false); }}
                className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                  mode === m ? 'bg-ink text-ivory' : 'text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={async () => {
              setBusy(true);
              await googleLogin();
              router.push('/dashboard');
            }}
            className="btn-ghost mb-5 w-full !rounded-xl"
          >
            <span className="font-bold text-primary">G</span>
            Continue with Google
          </button>

          <div className="mb-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-ink/10" />
            <span className="text-[11px] uppercase tracking-wider text-muted/70">or email</span>
            <div className="h-px flex-1 bg-ink/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="input-glass pl-10"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-glass pl-10"
              />
            </div>

            {(mode === 'login' || mode === 'register') && (
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 8 chars)"
                  className="input-glass pl-10"
                />
              </div>
            )}

            {mode === 'otp' && otpSent && (
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-primary" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP code"
                  className="input-glass pl-10 tracking-[0.35em]"
                />
                <p className="mt-1.5 text-[11px] text-muted">Demo verification code prefilled: <span className="font-semibold text-primary">482910</span></p>
              </div>
            )}

            {resetSent && (
              <div className="flex items-center gap-2 rounded-xl bg-sage/12 p-3 text-xs text-sage ring-1 ring-sage/25">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Password reset link &amp; 6-digit OTP sent to {email}.
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-[#B84434]/12 px-3.5 py-2.5 text-xs text-[#9B3224] ring-1 ring-[#B84434]/25">
                {error}
              </p>
            )}

            <MagneticButton className="w-full">
              <button type="submit" disabled={busy} className="btn-primary w-full !rounded-xl">
                {busy ? 'Processing…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create Account' : mode === 'otp' ? (otpSent ? 'Verify & Sign In' : 'Send OTP Code') : 'Send Reset Link'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </MagneticButton>
          </form>

          <p className="mt-5 text-center text-[11px] text-muted">
            Admin demo: <span className="font-medium text-ink">admin@fitmatch.ai</span> / <span className="font-medium text-ink">AdminFit@2026!</span>
          </p>
        </TiltCard>
      </motion.div>
    </div>
  );
}
