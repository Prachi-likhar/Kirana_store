import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/AuthProvider';
import type { BusinessType } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

const BUSINESS_OPTIONS: Array<{ value: BusinessType; label: string }> = [
  { value: 'general', label: 'General Business' },
  { value: 'kirana', label: 'Kirana / Grocery Store' },
  { value: 'retail', label: 'General Retail Store' },
  { value: 'wholesale', label: 'Wholesale & Distribution' },
  { value: 'pharmacy', label: 'Pharmacy / Medical Store' },
  { value: 'apparel', label: 'Apparel & Footwear' },
  { value: 'electronics', label: 'Electronics & Mobile' },
  { value: 'hardware', label: 'Hardware & Materials' },
  { value: 'services', label: 'Services / Workshop' },
];

export function LoginPage() {
  const { t } = useTranslation();
  const { login, registerShop } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('general');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(phone, pin);
      } else {
        await registerShop({ shopName, ownerName, phone, pin, businessType, language: 'hi' });
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md">
        <Card title={t('appTitle')}>
          <div className="mb-4 flex gap-2">
            <Button
              type="button"
              variant={mode === 'login' ? 'primary' : 'secondary'}
              className="flex-1"
              onClick={() => setMode('login')}
            >
              {t('auth.login')}
            </Button>
            <Button
              type="button"
              variant={mode === 'register' ? 'primary' : 'secondary'}
              className="flex-1"
              onClick={() => setMode('register')}
            >
              {t('auth.register')}
            </Button>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            {mode === 'register' && (
              <>
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder={t('auth.shopName')}
                  className="w-full rounded-xl border border-slate-300 px-3 text-base"
                />
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder={t('auth.ownerName')}
                  className="w-full rounded-xl border border-slate-300 px-3 text-base"
                />
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 text-base"
                  aria-label={t('auth.businessType')}
                >
                  {BUSINESS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </>
            )}

            <input
              type="tel"
              required
              pattern="\d{10}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('auth.phone')}
              className="w-full rounded-xl border border-slate-300 px-3 text-base"
            />
            <input
              type="password"
              required
              inputMode="numeric"
              minLength={4}
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={t('auth.pin')}
              className="w-full rounded-xl border border-slate-300 px-3 text-base"
            />

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? t('common.loading') : mode === 'login' ? t('auth.login') : t('auth.register')}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
