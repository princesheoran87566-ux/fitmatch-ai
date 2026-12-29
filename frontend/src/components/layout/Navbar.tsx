'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Menu, X, Sparkles, User as UserIcon, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/scan', label: 'Body Scan' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/wardrobe', label: 'Wardrobe' },
  { href: '/compare', label: 'Compare' },
  { href: '/assistant', label: 'AI Stylist' },
  { href: '/pricing', label: 'Pricing' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, notifications, markAllRead, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-canvas/80 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/40 transition group-hover:bg-primary/25">
            <Sparkles className="h-4.5 w-4.5 text-primary" />
          </div>
          <div className="leading-none">
            <span className="text-[15px] font-semibold tracking-tight text-white">FitMatch</span>
            <span className="ml-1 text-[15px] font-semibold text-primary">AI</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.09] ring-1 ring-white/10"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20"
            >
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/75 transition hover:border-white/25 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="glass-panel absolute right-0 mt-3 w-80 overflow-hidden rounded-2xl p-3"
                >
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/70">Notifications</span>
                    <button
                      type="button"
                      onClick={() => { markAllRead(); setNotifOpen(false); }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {notifications.slice(0, 4).map((n) => (
                      <div key={n.id} className="rounded-xl bg-white/[0.04] p-2.5 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-white">{n.title}</span>
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-white/60">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:border-primary/40"
              >
                <UserIcon className="h-3.5 w-3.5 text-primary" />
                <span>{user.name.split(' ')[0]}</span>
                <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                  {user.plan}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/65 transition hover:border-white/25 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link href="/auth" className="btn-primary hidden !px-4 !py-2 !text-xs sm:inline-flex">
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-white/10 bg-canvas/95 px-4 pb-5 pt-3 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    pathname === link.href ? 'bg-primary/15 text-primary' : 'text-white/75 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/5">
                Body Profile
              </Link>
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/5">
                Admin Panel
              </Link>
              {!user && (
                <Link href="/auth" onClick={() => setMobileOpen(false)} className="btn-primary mt-2 w-full">
                  Sign in / Get Started
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
