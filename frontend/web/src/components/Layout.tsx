import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Package, ShoppingCart, Truck, Receipt, Users, UserCheck, IndianRupee, TrendingUp, Bell, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { VoiceBar } from '../voice/VoiceBar';

export function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const { user, shop, logout } = useAuth();
  const location = useLocation();

  const ownerLinks = [
    { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/inventory', label: t('nav.inventory'), icon: Package },
    { to: '/sales', label: t('nav.sales'), icon: ShoppingCart },
    { to: '/purchases', label: 'Purchases', icon: Truck },
    { to: '/expenses', label: 'Expenses', icon: Receipt },
    { to: '/khata', label: t('nav.khata'), icon: Users },
    { to: '/employees', label: t('nav.employees'), icon: UserCheck },
    { to: '/finance', label: t('nav.finance'), icon: IndianRupee },
    { to: '/insights', label: 'Insights', icon: TrendingUp },
    { to: '/notifications', label: 'Alerts', icon: Bell },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const employeeLinks = [
    { to: '/employee', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  const links = user?.role === 'employee' ? employeeLinks : ownerLinks;

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
          <div>
            <div className="text-lg font-bold text-brand-700">{shop?.name || t('appTitle')}</div>
            <div className="text-xs text-slate-500">
              {shop?.profile?.label || shop?.businessType || 'Business'} · {user?.name}
            </div>
          </div>
          <button
            onClick={logout}
            className="inline-flex min-h-[48px] items-center gap-1 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" /> {t('common.logout')}
          </button>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 pb-2">
          {links.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${
                  active ? 'bg-brand-700 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl p-4">{children}</main>
      <VoiceBar />
    </div>
  );
}
