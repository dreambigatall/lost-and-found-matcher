'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, PlusCircle, Search, Compass, Database } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api';

export function Navbar() {
  const pathname = usePathname();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const handleSeed = async () => {
    try {
      setSeeding(true);
      const res = await api.seedDatabase();
      setSeedMessage(`✓ Loaded ${res.count} test scenarios`);
      setTimeout(() => {
        setSeedMessage(null);
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Failed to seed');
    } finally {
      setSeeding(false);
    }
  };

  const navLinks = [
    { href: '/', label: 'Overview', icon: Compass },
    { href: '/reports', label: 'Browse Reports', icon: Search },
    { href: '/matches', label: 'All Matches', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:bg-indigo-700 transition">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                Campus <span className="text-indigo-600">Lost & Found</span>
              </span>
              <span className="hidden sm:block text-xs text-slate-400 font-medium -mt-1">
                Explainable Matching Engine
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleSeed}
              disabled={seeding}
              title="Reset and load realistic test reports into SQLite"
              className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span>{seedMessage || (seeding ? 'Seeding...' : 'Load Sample Data')}</span>
            </button>

            <Link
              href="/reports/new"
              className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Report</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
