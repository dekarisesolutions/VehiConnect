import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Camera,
  LayoutDashboard,
  Menu,
  QrCode,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';

export default function AdminLayout({ children, onOpenGenerate, onRequestResetDemo }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      to: '/admin',
      end: true,
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/scanner',
      end: false,
      label: 'QR Scanner',
      icon: Camera,
    },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-slate-900 px-4 py-6 text-slate-200">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">VehiConnect</h1>
              <p className="text-[11px] font-medium text-slate-400">Smart QR Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Generate CTA */}
        {onOpenGenerate && (
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onOpenGenerate();
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-500"
          >
            <QrCode className="h-4 w-4" />
            Generate QR
          </button>
        )}

        {/* Navigation */}
        <nav className="mt-6 space-y-1.5">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Management
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Demo Controls */}
      <div className="space-y-3 border-t border-slate-800 pt-4">
        <div className="rounded-xl bg-slate-800/70 p-3">
          <p className="text-xs font-semibold text-slate-200">Frontend Demo Mode</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            All QR tags and registrations are persisted locally in browser localStorage.
          </p>
        </div>

        {onRequestResetDemo && (
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onRequestResetDemo();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-50 w-68 max-w-xs shrink-0">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              <span className="text-sm font-bold text-slate-900">VehiConnect</span>
            </div>
          </div>
          {onOpenGenerate && (
            <button
              type="button"
              onClick={onOpenGenerate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <QrCode className="h-3.5 w-3.5" />
              Generate
            </button>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
